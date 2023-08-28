import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { EnterpriseService } from '@app/pages/category/shared/services/enterprise.service';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { ReportConfirmService } from '@app/pages/report-form/shared/services/report-confirm.service';
@Component({
  selector: 'app-update-confirmreport',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss']
})
export class UpdateComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;
  @Input() extraCode: string;
  @Input() extraSubCode: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('updateModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id","createdat", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "typecode"];

  isShowLoading: boolean = false;
  isCreateModal: boolean = false;
  updateDataId: string = "";
  showData: any;
  _returnData: object = {};

  isCollapsed:boolean = true;
  // refuseReason:string = '';
  //
  censorshipStatusSub:string = 'CensorshipStatus';
  censorshipStatusCodeSub:string = 'CensorshipStatusCode';
  // map
  isShowMap: boolean = false;
  isShowFillingInput: boolean = false;
  mapShape: ShapeModel = new ShapeModel;

  coords: string = "";
  fillingInputShape: ShapeModel = new ShapeModel;
  mapClickedShape: ShapeModel = new ShapeModel;
  mapClicked: MapClickedModel = new MapClickedModel;


  constructor(
    public reportConfirmService: ReportConfirmService,
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,

    private authService: AuthService,
    private enterpriseService: EnterpriseService,
    private pubSubService: PubSubService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  customChildFields(){
    for (let field of this.childFields) {
      // field.code = Basic.lowercaseFirstLetter(field.code);
      if (field.code.toLowerCase() === "shape") {
        this.isShowMap = true;
      }
      if(field.code.toLowerCase() == 'incidenttype' || field.code.toLowerCase() == 'incidentdate'){ // required update
        field.required = 1;
      }   
      if(field.code.toLowerCase() == 'code' || field.code.toLowerCase() == 'businesscode'){ // required update
        field.preventEdit = 1;
      }   
    }

    if (this.isShowMap) {
      if (this.isCreateModal) this.mapShape = new ShapeModel;
      else {
        this.mapShape = this.showData ? this.showData.shape : new ShapeModel;
        if (this.mapShape.coordinates) this.coords = this.mapShape.coordinates[0] + "," + this.mapShape.coordinates[1];
      }
    }
  }
  open(post:any, objField:any) {
    this.showData = post;
    this.childFields = objField;
    this.customChildFields();
    this.isCollapsed = true;
    this.updateDataId = post.id ? post.id : '';
    this.filterNotInputFields();
    this.openModal();
  }
 
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
  }

  close() {
    this.modalReference.close();
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showData, this.isCreateModal, this.childFields, this.notShowingFields);
  }

  onFormChange($event) {
    this._returnData = $event;
    if(this._returnData[this.censorshipStatusSub] && this._returnData[this.censorshipStatusSub].value == "2"){
      this.isCollapsed = false;
    }
    else{
      this.isCollapsed = true;
    }
  }
  //#endregion

  //#region submit data
  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      // point
      if (this.coords) {
        let lnglatArr = this.coords.split(",");
        if (this.isCreateModal || (!this.isCreateModal && this.mapShape.coordinates && (parseFloat(lnglatArr[0]) != this.mapShape.coordinates[0]) && (parseFloat(lnglatArr[1]) != this.mapShape.coordinates[1]))) {
          data["Shape"] = {
            type: "Point",
            coordinates: [parseFloat(lnglatArr[0]), parseFloat(lnglatArr[1])]
          };
          data["District"] = {
            code: (this.mapClicked.district && this.mapClicked.district.code) ? this.mapClicked.district.code : null
          }
          data["Ward"] = {
            code: (this.mapClicked.ward && this.mapClicked.ward.code) ? this.mapClicked.ward.code : null
          }
        }
      }
      if(data[this.censorshipStatusSub]){
        data[this.censorshipStatusCodeSub] = data[this.censorshipStatusSub].code;
        // if(data[this.censorshipStatusSub].code == '2' && this.refuseReason){
        //   data['RefuseReason'] = this.refuseReason;
        // }
      }
      this.update(this.updateDataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }


  update(id: string, data:any) {
    this.reportConfirmService.updateReportConfirm(id, this.extraCode, this.extraSubCode, data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant("enterprise-report-form-update-success"));
        this.close();
        this.onActionSuccess.emit();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

 

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  onMapClicked($event: MapClickedModel) {
    this.mapClickedShape = $event.shape;
    this.mapClicked = $event;
    this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    this.isShowFillingInput = false;
  }

  toggleFillingInput() {
    this.isShowFillingInput = !this.isShowFillingInput;
  }

  onFillingInput($event) {
    this.fillingInputShape = new ShapeModel;
    this.fillingInputShape.coordinates = $event;
    this.fillingInputShape.type = DrawType.Point;
    // this.mapClickedShape = $event.shape;
    // this.mapClicked = $event;
    // this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
    // this.pubSubService.onFillingCoordinates(this.mapClickedShape);
  }

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
