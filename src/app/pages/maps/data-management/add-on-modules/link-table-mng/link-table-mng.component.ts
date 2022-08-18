import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { CreateComponent } from './create/create.component';
import { MapModalComponent } from './tools/map-modal/map-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { ImportExcelComponent } from './tools/import-excel/import-excel.component';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { ChildsComponent } from './childs/childs.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { PetrolCategoryComponent } from './petrol-category/petrol-category.component';
import { PetrolStationEqptModel } from './shared/models/link-table-mng.model';
import { saveAs } from 'file-saver';

@Component({
  selector: 'link-table-mng',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss']
})
export class LinkTableMngComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionLinkTable = new EventEmitter<object>();
  @ViewChild('linkTableMngModal') modal: any;
  @ViewChild(CreateComponent) _actionModal: CreateComponent;
  @ViewChild(MapModalComponent) _mapModal: MapModalComponent;
  @ViewChild(ChildsComponent) _childsMngModal: ChildsComponent;
  @ViewChild(PetrolCategoryComponent) _petrolCategoryModal: PetrolCategoryComponent;
  @ViewChild(ImportExcelComponent) _importExcelModal: ImportExcelComponent;
  @ViewChild(DetailModalComponent) _detailModal: DetailModalComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  modalType: string = "delete";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  parentData: any;
  usedCode: string = "";

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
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

  showOrderNum = false;
  constructor(private modalService: NgbModal, private toast: ToastrService, public translate: TranslateService, private layerListService: LayerListService, 
    private authService: AuthService, private mapService: MapService, private userPermService: UserPermissionService) { }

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
    this.isShowMap = false;
    this.childFields = [];
    this.parentData = null;
    this.showingData = [];
    this.searchKey = "";
    this.page = 1;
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
    if (this.parentData.businessCode) this.usedCode = this.parentData.businessCode;
    else this.usedCode = this.parentData.code;

    // *ngIf show order number
    this.showOrderNum = this.childData.code == "IndustrialClusterEnt" ? true : false
    
    this.loadData(this.childData.code, this.usedCode, this.searchKey);
    this.getCurrentObjClass(this.childData.code, this.childData.subCode);
    this.getLayerFields(this.childData.code, this.childData.subCode);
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

  close(){
    this.modalReference.close();
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.childFields = result.data as LayerFieldsModel[];
        for (let field of this.childFields){
          if (field.code.toLowerCase() === "shape") this.isShowMap = true;
          if (this.notShowingFields.includes(field.code.toLowerCase()) || !field.componentUI) this.childFields = Basic.removeObj(this.childFields, field);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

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
    this.loadData(this.childData.code, this.usedCode, this.searchKey);
  }

  create() {
    this._actionModal.open(this.childData, "create", null, this.parentData.code, this.parentData.businessCode, this.parentLayer);
  }

  update(data){
    this._actionModal.open(this.childData, "update", data, this.parentData.code,  this.parentData.businessCode, this.parentLayer);
  }

  delete(data){
    this._deleteModal.open(data.id)
  }

  onActionSuccess(){
    this.loadData(this.childData.code, this.usedCode, this.searchKey);
    this.onActionLinkTable.emit();
  }

  deleteData($event){
    let id = $event;
    this.mapService.deleteFeatureFromLayer(this.childData.code, this.parentLayer.subCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this.loadData(this.childData.code, this.usedCode, this.searchKey);
        this._deleteModal.close();
        this.onActionLinkTable.emit();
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

  viewChild(childObjClassCode: string, data:any) {
    let parentKeyValue = new KeyValueModel;
    if (childObjClassCode == "ChemicalDanger") {
      parentKeyValue = {
        key: "tradeCode",
        value: data.tradeCode
      }
      this._childsMngModal.open(childObjClassCode, this.childData, parentKeyValue, this.parentData, this.parentLayer);
    }
    if (childObjClassCode == "IndustrialClusterEntLog") {
      parentKeyValue = {
        key: "entCode",
        value: data.entCode
      }
      this._childsMngModal.open(childObjClassCode, this.childData, parentKeyValue, this.parentData, this.parentLayer);
    }
    if (childObjClassCode == "PetrolStationTank") {
      let petrolStationEqpt = data as PetrolStationEqptModel;
      this._petrolCategoryModal.open(childObjClassCode, petrolStationEqpt, this.parentLayer);
    }
  }

  //#region Import Excel && View Detail only for Chemical Detail 
  openImportExcelModal(){
    this._importExcelModal.open(this.childData, this.parentLayer);
  }

  openDetailModal(){
    this._detailModal.open(this.childData, this.parentData)
  }
  //#endregion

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

  downloadFile(row) {
    if (row.fileName){
      saveAs(row.fileURL, row.fileName);
    } else {
      this.toast.error(this.translate.instant("global_attach_file_not_found"));
    }
  }

  calcOrderNum(index: number) {
    return (this.pageSize * (this.page - 1)) + (index + 1)
  }
}
