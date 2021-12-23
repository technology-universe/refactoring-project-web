import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, ShapeModel, MapClickedModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";

@Component({
  selector: 'action-link-table',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<object>();
  @ViewChild('actionLinkTableMngModal') modal: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  parentCode: string = "";
  parentBusinessCode: string = "";
  notShowingFields: string[] = ["id", "createdat", "code", "businesscode", "updatedat", "statusupdat", "shape", "district", "ward"];

  showingData: any;
  parentLayer: LayerListModel = new LayerListModel;
  updateDataId: string = "";

  actionType: string = "create";
  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  mapShape: ShapeModel = new ShapeModel;

  coords: string = "";
  mapClickedShape: ShapeModel = new ShapeModel;
  mapClicked: MapClickedModel = new MapClickedModel;
  _returnData: object = {};
  basicDataType: string[] = ["string", "double", "int", "float", "Date", "DateTime", "ArrayObjType"];

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(data: ChildTableModel, actionType: string, actionData: any, parentCode: string, parentBusinessCode: string, parentLayer: LayerListModel) {
    //reset data
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.mapShape = new ShapeModel;
    this.coords = "";
    this.isShowMap = false;

    this.showingData = actionData;
    this.childData = data;
    this.actionType = actionType;
    this.parentCode = parentCode;
    this.parentBusinessCode = parentBusinessCode;
    this.parentLayer = parentLayer;
    this.checkActionType(this.actionType);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  openModal(){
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

  close(){
    this.modalReference.close();
  }

  checkActionType(actionType){
    if (actionType == "create") {
      this.isCreateModal = true;
      this.showingData = null;
    }
    
    if (actionType == "update") {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.getCurrentObjClass(this.childData.code, this.childData.subCode);
    this.getLayerFields(this.childData.code, this.childData.subCode);
  }
  
  getCurrentObjClass(layerCode, layerSubCode) {
    try {
      this.layerListService.getObjClassByCodeAndSubCode(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as LayerListModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
              this.childLayer = oc;
              break;
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.childFields = result.data as LayerFieldsModel[];
          for (let field of this.childFields){
            if (field.code.toLowerCase() === "shape") {
              this.isShowMap = true;
              break;
            }
          }
          if (this.isShowMap) {
            if (this.isCreateModal) this.mapShape = new ShapeModel;
            else {
              this.mapShape = this.showingData ? this.showingData.shape : new ShapeModel;
              if (this.mapShape.coordinates) this.coords = this.mapShape.coordinates[0] + "," + this.mapShape.coordinates[1];
            }
          }
          this.openModal();
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  //#region Auto Form
  checkType(value){
    return typeof value;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreateModal, this.childFields, this.notShowingFields);
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["Code"] = this.parentCode;
      if (this.parentBusinessCode) data["BusinessCode"] = this.parentBusinessCode;
      if (this.coords) {
        let lnglatArr = this.coords.split(",");
        if (this.isCreateModal || (!this.isCreateModal && this.mapShape.coordinates && (parseFloat(lnglatArr[0]) != this.mapShape.coordinates[0]) && (parseFloat(lnglatArr[1]) != this.mapShape.coordinates[1]))) {
          data["Shape"] = {
            type: "Point",
            coordinates: [parseFloat(lnglatArr[0]), parseFloat(lnglatArr[1])]
          };
          data["District"] = {
            code: this.mapClicked.district ? this.mapClicked.district.code : ""
          }
          data["Ward"] = {
            code: this.mapClicked.ward ? this.mapClicked.ward.code : ""
          }
        }
      }
      if (this.isCreateModal) {
        this.create(data)
      }
      else {
        if (data["Year"] && (data["Year"] == this.showingData.year)) {
          delete data["Year"];
        }
        this.update(this.updateDataId, data);
      }
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    try {
      let code = this.childData.code;
      if (this.parentLayer.subCode) code = code + "/" + this.parentLayer.subCode;
      this.mapService.addFeatureToLayer(code, this.childData.subCode, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_create_success"));
          this.onActionSuccess.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  update(id: string, data){
    try {
      let code = this.childData.code;
      if (this.parentLayer.subCode) code = code + "/" + this.parentLayer.subCode;
      this.mapService.updateFeatureToLayer(code, this.childData.subCode, id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_update_success"));
          this.onActionSuccess.emit();
          this.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion

  onMapClicked($event: MapClickedModel){
    this.mapClickedShape = $event.shape;
    this.mapClicked = $event;
    this.coords = this.mapClickedShape.coordinates[0] + "," + this.mapClickedShape.coordinates[1];
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }
}
