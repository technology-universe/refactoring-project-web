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
import { remove } from 'ol/array';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'enterprise-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Input() centerPage: boolean;
  @Input() size: string;
  @Output()  onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableMngModal') modal: any;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  ObjectField: ObjectFieldModel = {objClassCode:'EnterprisesDPI'} as ObjectFieldModel; // EnterPrisesDPI
  childFields: LayerFieldsModel[] = [];
  notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "objectid", "typecode"];
  removeShowingFields: string[] = ["shape"]


  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  updateDataId: string = "";
  showingData: any;
  _returnData: object = {};

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,

    private authService: AuthService,
    private enterpriseService: EnterpriseService,
    private pubSubService: PubSubService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }
  // open(data: ChildTableModel, actionType: string, actionData: any, parentCode: string, parentBusinessCode: string, parentLayer: LayerListModel) {
  //   //reset data
  //   this.childData = new ChildTableModel;
  //   this.childLayer = new LayerListModel;
  //   this.childFields = [];
  //   this.mapShape = new ShapeModel;
  //   this.coords = "";
  //   this.isShowMap = false;

  //   this.showingData = actionData;
  //   this.childData = data;
  //   this.actionType = actionType;
  //   this.parentCode = parentCode;
  //   this.parentBusinessCode = parentBusinessCode;
  //   this.parentLayer = parentLayer;
  //   this.checkActionType(this.actionType);
  // }
  open(actionData:any, actionType:string) {
    //reset data
    this.childFields = [];

    this.showingData = actionData;
    this.actionType = actionType;
    this.checkActionType(this.actionType);
  }

  checkActionType(actionType:string) {
    if (actionType == "create") {
      this.isCreateModal = true;
      this.showingData = null;
    }

    if (actionType == "update") {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.getLayerFields(this.ObjectField.objClassCode, this.ObjectField.objClassSubCode);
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

 

  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        this.customFieldEntDPI(this.childFields);
        this.openModal();
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  customFieldEntDPI(childFields:LayerFieldsModel[]){
    childFields.forEach(ch=>{
      this.removeShowingFields.forEach(re=>{
        if(re == ch.code.toLowerCase()){
          let index = childFields.indexOf(ch);
          childFields.splice(index, 1);
          // childFields = Basic.removeObj(childFields, ch);
        }
      })
    })
  }
  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreateModal, this.childFields, this.notShowingFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.isCreateModal) {
        this.create(data)
      }
      else {
        this.update(this.updateDataId, data);
      }
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data) {
    this.enterpriseService.createEntDPI(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.onActionSuccess.emit();
        this.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data) {
    this.enterpriseService.updateEntDPI(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
         this.onActionSuccess.emit();
        this.close();
      } else {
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



  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
