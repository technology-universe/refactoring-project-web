import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import {NgbModal, ModalDismissReasons, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { CreateForDocComponent } from './create/create.component';
import { MapModalForDocComponent } from './map-modal/map-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { DangerChemiscalMngForDocComponent } from './childs/danger-chemiscal-mng/danger-chemiscal-mng.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapOLService } from '@app/core/map-ol/services/map.service';

@Component({
  selector: 'link-table-mng-for-doc',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss']
})
export class LinkTableMngForDocComponent implements OnInit {

  // @Output() onClick = new EventEmitter<string>();
  // @Input() type:string;
  // @Input() title:string;
  // @Input() content:string;
  @Input() centerPage:boolean;
  @Input() size: string;
  @ViewChild('linkTableMngModal') modal: any;
  @ViewChild(CreateForDocComponent) _actionModal: CreateForDocComponent;
  @ViewChild(MapModalForDocComponent) _mapModal: MapModalForDocComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild(DangerChemiscalMngForDocComponent) _dangerChemicalMngModal: DangerChemiscalMngForDocComponent;
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  modalType: string = "delete";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  parentData: any;
  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  // notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "district", "ward"]
  notShowingFields: string[] = ["code", "businesscode", "id", "createdat", "updatedat", "statusupdat", "shape", "objectid", "chemicaldangers"];

  parentLayer: LayerListModel = new LayerListModel;
  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;
  searchKey: string = "";

  isShowLoading: boolean = false;
  isShowMap: boolean = false;

  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapOLService, private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  open(data: ChildTableModel, parentData: any, parentLayer: LayerListModel) {
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.childFields = [];
    this.parentData = null;
    this.searchKey = "";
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
    this.parentData = parentData;
    this.parentLayer = parentLayer;
    this.childData = data;
    this.loadData(this.childData.code, this.parentData.code, this.searchKey);
    this.getCurrentObjClass(this.childData.code, this.childData.subCode);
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

  close(){
    this.modalReference.close();
  }

  getLayerFields(layerCode, layerSubCode){
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.childFields = result.data as LayerFieldsModel[];
          console.log("childFields", this.childFields);
          for (let field of this.childFields){
            if (field.code.toLowerCase() === "shape") this.isShowMap = true;
            if (this.notShowingFields.includes(field.code.toLowerCase())) this.childFields = Basic.removeObj(this.childFields, field);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
  }

  checkUnitField(field: LayerFieldsModel): boolean {
    if (!field) return false;
    const extra = field?.extra;
    if(extra && Basic.checkValidJSONString(extra)) {
      const jsonExtra = JSON.parse(extra);
      return jsonExtra?.isMeasureUnit;
    }
    return false;
  }

  getUnitField(field: LayerFieldsModel): LayerFieldsModel {
    if (!field) return null;

    for (const childField of this.childFields) {
      const extra = childField?.extra;
      if(extra && Basic.checkValidJSONString(extra)) {
        const jsonExtra = JSON.parse(extra);
        if(jsonExtra?.parentComponentUI === field.code) {
          return childField;
        }
      }
    }

    return null;
  }

  getCurrentObjClass(layerCode, layerSubCode) {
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
        this.toast.error(error.message);
      })

  }

  loadData(childCode, parentCode, searchKey) {
    this.isShowLoading = true;
    if (this.parentLayer.subCode) childCode = childCode + "/" + this.parentLayer.subCode;
      this.mapService.getLinkTableByCode(childCode, parentCode, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        this.isShowLoading = false;
        if (result.code == 0) {
          this.showingData = result.data;
          console.log("showingData", this.showingData);
          this.getLayerFields(this.childData.code, this.childData.subCode);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      })

  }

  // returnFieldData(objField: LayerFieldsModel, data){
  //   let returnData;
  //   let returnVal = "";
  //   for (const [key, value] of Object.entries(data)) {
  //     if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
  //   } 
  //   if (returnData) {
  //     let checkTypeReturnString = ["string", "double", "int", "number", "float"];
  //     if (checkTypeReturnString.includes(objField.dataType))  returnVal = returnData;
  //     if (objField.componentUI == "Combobox(SingleChoice)") returnVal = returnData.name;
  //     if (objField.componentUI == "Combobox(MultiChoice)") {
  //       if (returnData && returnData.length > 0) {
  //         returnVal = ""
  //         for (let data of returnData) {
  //           if (returnVal == "") returnVal = returnVal.concat(data.name);
  //           else returnVal = returnVal.concat("<br>" + data.name);
  //         }
  //       }
  //     } 
  //     if (objField.dataType === "Date") returnVal = Basic.formatDate(returnData);
  //     if (objField.dataType === "DateTime") returnVal = Basic.formatDateTime(returnData);

  //     if (returnVal) return returnVal;
  //     else return null;  
  //   } else {
  //     return null;
  //   }
  // }

  returnFieldData(objField: LayerFieldsModel, data){
    if (!objField) return null;
    let returnData;
    let returnVal = "";
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    } 
    if (returnData) {
      let checkTypeReturnString = ["string", "double", "int", "number", "float"];
      if (checkTypeReturnString.includes(objField.dataType))  returnVal = returnData;
      if (objField.componentUI == "TextArea") returnVal = AutoFormProcess.formatTextArea(returnData);
      if (objField.componentUI == "Combobox(SingleChoice)") returnVal = returnData.name;
      if (objField.componentUI == "Combobox(MultiChoice)") {
        if (returnData && returnData.length > 0) {
          returnVal = ""
          for (let data of returnData) {
            if (returnVal == "") returnVal = returnVal.concat(data.name);
            else returnVal = returnVal.concat("<br>" + data.name);
          }
        }
      } 
      if (objField.dataType === "Date") returnVal = Basic.formatDate(returnData);
      if (objField.dataType === "DateTime") returnVal = Basic.formatDateTime(returnData);
      if (returnVal) return returnVal;
      else return null;  
    } else {
      return null;
    }
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.childData.code, this.parentData.code, this.searchKey);
  }

  create() {
    this._actionModal.open(this.childData, "create", null, this.parentData.code, this.parentLayer);
  }

  update(data){
    this._actionModal.open(this.childData, "update", data, this.parentData.code, this.parentLayer);
  }

  delete(data){
    this._deleteModal.open(data.id)
  }

  onActionSuccess(){
    this.loadData(this.childData.code, this.parentData.code, this.searchKey);
  }

  deleteData($event){
    let id = $event;
    this._deleteModal.close();
    let code = this.childData.code;
    if (this.parentLayer.subCode) code = code + "/" + this.parentLayer.subCode;
      this.mapService.deleteFeatureFromLayer(code, this.childData.subCode, id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("global_delete_success"));
          this.loadData(this.childData.code, this.parentData.code, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })

  }

  viewMap(data){
    this._mapModal.open(data.shape, this.childData, data);
  }
  viewDangerChemicalMng(data){
    let tradeCode = data.tradeCode;
    if (tradeCode) this._dangerChemicalMngModal.open(tradeCode, this.childData, this.parentData, this.parentLayer);
    else this.toast.error(this.translate.instant("extended-management-danger_chemical-error"));
  }

}
