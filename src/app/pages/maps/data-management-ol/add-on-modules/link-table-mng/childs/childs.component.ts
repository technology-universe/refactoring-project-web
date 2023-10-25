import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { LayerFieldsModel, LayerListModel, ChildTableModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { CreateChildComponent } from './create-child/create-child.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DecimalPipe } from '@angular/common';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'childs-modal',
  templateUrl: './childs.component.html',
  styleUrls: ['./childs.component.scss'],
  providers: [DecimalPipe]
})
export class ChildsComponent implements OnInit {
  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onLoadData = new EventEmitter<object>();

  @ViewChild('linkTableChildMngModal') modal: any;
  @ViewChild(CreateChildComponent) _actionModal: CreateChildComponent;
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  modalType: string = "delete";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;
  //data of layers doit 
  grandData: any;
  grandLayer: LayerListModel = new LayerListModel;
  //link table data
  parentKeyValue: KeyValueModel = new KeyValueModel;
  parentTableModel: ChildTableModel = new ChildTableModel;
  //child of link table
  childLayer: LayerListModel = new LayerListModel;
  childFields: LayerFieldsModel[] = [];
  showingFields: LayerFieldsModel[] = [];
  // notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "district", "ward", "objectid"];
  notShowingFields: string[] = [];

  childObjClassCode: string = "";

  showingData: any = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";

  isShowLoading: boolean = false;

  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,    
    private authService: AuthService,
    private mapService: MapOLService,
    private userPermService: UserPermissionService,
    private decimalPipe: DecimalPipe
    ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  open(childObjClassCode: string, parentTableModel: ChildTableModel, parentKeyValue: KeyValueModel, grandData: any, grandLayer: LayerListModel) {
    this.showingData = [];
    this.searchKey = "";
    this.childFields = [];
    this.showingFields = [];
    this.childObjClassCode = "";
    this.grandLayer = new LayerListModel;
    this.grandData = null;
    this.parentTableModel = new ChildTableModel;
    this.parentKeyValue = new KeyValueModel;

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
    //binding data
    this.grandData = grandData;
    this.grandLayer = grandLayer;
    this.parentTableModel = parentTableModel;
    this.childObjClassCode = childObjClassCode;
    this.parentKeyValue = parentKeyValue;
    this.loadData(this.grandData.code, this.parentKeyValue.value, this.searchKey);
    this.getLayerFields(this.childObjClassCode, "");
    this.getCurrentObjClass(this.childObjClassCode, "");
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
        this.showingFields = this.childFields.filter(objField => objField?.componentUI && objField?.[ObjectFieldShowType.List]);
        for (let field of this.childFields){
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

  loadData(parentCode: string, tradeCode: string, searchKey: string) {
    this.isShowLoading = true;
    this.mapService.getLinkTableChildByCode(this.childObjClassCode, parentCode, tradeCode, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.isShowLoading = false;
      if (result.code == 0) {
        this.showingData = result.data;
      } else if (result.code == 4) {
        this.showingData = [];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  returnFieldData(objField: LayerFieldsModel, data){
    let returnData;
    let returnVal = "";
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    } 
    if (returnData) {
      let checkTypeReturnString = ["string", "double", "int", "number", "float"];
      if (["string"].includes(objField.dataType))  returnVal = returnData;
      if (["double", "int", "number", "float"].includes(objField.dataType))  returnVal = this.decimalPipe.transform(returnData, '1.0-10');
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
    this.loadData(this.grandData.code, this.parentKeyValue.value, this.searchKey);
  }

  create() {
    this._actionModal.open(this.childObjClassCode, this.parentKeyValue, this.grandData, "create", null);
  }

  update(data){
    this._actionModal.open(this.childObjClassCode, this.parentKeyValue, this.grandData, "update", data);
  }

  delete(data){
    this._deleteModal.open(data.id)
  }

  onActionSuccess(){
    this.loadData(this.grandData.code, this.parentKeyValue.value, this.searchKey);
    this.onLoadData.emit();
  }

  deleteData($event){
    let id = $event;
    this.mapService.deleteFeatureFromLayer(this.childObjClassCode, "", id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this._deleteModal.close();
        this.onActionSuccess();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

}
