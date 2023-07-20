import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import { LayerFieldsModel, LayerListModel, PopupDataModel, ChildTableModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LinkTableMngComponent } from '../../add-on-modules/link-table-mng/link-table-mng.component';
import { Router } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapOLService } from '@app/core/map-ol/services/map.service';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss'],
  animations: [
    trigger('popupAnimations', [      
      transition(':enter', [
        style({transform: 'translateY(-100%)'}),
        animate('200ms ease-in', style({transform: 'translateY(0%)'}))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({transform: 'translateY(-100%)'}))
      ])
    ])
  ],
  providers: [DecimalPipe]
})
export class PopupDataComponent implements OnInit {
  /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/ 
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  linkTable: ChildTableModel[] = [];
  //popup
  _data: any = {};
  _title: string = "";
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _basicInforData: object = {};
  _detailInforData: object = {};
  _currentLayerFields: LayerFieldsModel[] = [];
  _currentPopupInfoCode: string = "";
  
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  _popupSize: string = 'md';

  @Input() position:string;  
  @Input() set inputListLayers(v : LayerListModel[]) {
    this.listLayers = v;
  }

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();

  @ViewChild(PopupExtendComponent) _popupExtend: PopupExtendComponent;
   //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //link mng
  @ViewChild(LinkTableMngComponent) _linkTableModal: LinkTableMngComponent;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(
    public translate: TranslateService,
    private mapService: MapOLService,
    private toast: ToastrService,
    private layerListService: LayerListService,
    
    private authService: AuthService,
    private userPermService: UserPermissionService,
    private routerService: Router,
    private decimalPipe: DecimalPipe) { 
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
    this.loadData();

    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }
  //#region getLayer and check perm
  loadData(){
    // this.layerListService.getList("").subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.listLayers = result.data as LayerListModel[];
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  getCurrentLayerForPopup(code: string, subCode: string){
    for (let item of this.listLayers){
      if (item.code === code && item.subCode === subCode) return item;
    }
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }
  //#endregion

  //#region sort original when show data

  originalOrder(){
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }
  
  //#endregion

  //#region open & close popup
  open(title: string, data: object, code: string, subCode: string){
    this._popupExtend.close();
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this._currentLayerFields = [];
    this._currentPopupInfoCode = "";

    this._title = "" + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;

    this.getLayerFields(this._layerCode, this._layerSubCode);

    this.currentLayer = this.getCurrentLayerForPopup(this._layerCode, this._layerSubCode);
    this.linkTable = [];
    if (Basic.checkValidJSONString(this.currentLayer.extra)) {
      let extraData = JSON.parse(this.currentLayer.extra)
      if (extraData.childs) {
        for (let item of extraData.childs) {
          this.linkTable.push(this.processAndRenderColorAndIcon(item))
        }
      }
    }
  }

  close(){
    this.isHiddenPopup = true;
    // this.pubSubService.onClosedPopupData();
    this._popupExtend.close();
    this.onClose.emit();
  }
  
  openInfoModal(key: string, title: string, data: any){
    if (this._currentPopupInfoCode != key) {
      this._currentPopupInfoCode = key;
      this._popupExtend.open(title, this._popupSize, data);
    } else {
      this._currentPopupInfoCode = "";
      this._popupExtend.close();
    }
  }

  toggleBasicInfor(){
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor(){
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  togglePopupMinimize(){
    this._isMinimizePopup = !this._isMinimizePopup;
    this._popupExtend.close();
  }

  togglePopupSize(size: string){
    this._popupSize = size;
  }

  headerClick(){
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
  //#endregion

  //#region Format to show data
  reloadPopupData() {
    this.mapService.getFeatureOfLayerById(this._data.id, this._layerCode, this._layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._data = result.data;
        this.checkNotSharingFields(this._currentLayerFields);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }  

  refreshData(data: object) {
    if (!data) return;
    this._data = data;
    this.checkNotSharingFields(this._currentLayerFields);
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._currentLayerFields = result.data as LayerFieldsModel[];
        this.checkNotSharingFields(this._currentLayerFields);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    //showing all layerfields & check basic || detail data
    this._basicInforData = [];
    this._detailInforData = [];
    for (let field of layerFields){
      if (this._basicInforFields.includes(field.code.toLowerCase())) {
        this._basicInforData[Basic.lowercaseFirstLetter(field.code)] = {
          value: this._data[Basic.lowercaseFirstLetter(field.code)],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : "",
          parentCondition: field.parentCondition ? field.parentCondition : "",
          componentUi: field.componentUI ? field.componentUI : ""
        }
        if (field.allowShare === 0 && this._currentRole === "LGSP") delete this._basicInforData[Basic.lowercaseFirstLetter(field.code)];
      }
      else {
        this._detailInforData[Basic.lowercaseFirstLetter(field.code)] = {
          value: this._data[Basic.lowercaseFirstLetter(field.code)],
          name: field.name,
          seqNumber: field.seqNum,
          dataType: field.dataType,
          parentCode: field.parentCode ? field.parentCode : "",
          parentCondition: field.parentCondition ? field.parentCondition : "",
          componentUi: field.componentUI ? field.componentUI : ""
        }
        if (field.allowShare === 0 && this._currentRole === "LGSP") delete this._detailInforData[Basic.lowercaseFirstLetter(field.code)];
      }
    }
    // // fix fillRate - Tỉ lệ lắp đầy(%)
    // if(this._layerCode.toLowerCase() == 'industrialcluster'){
    //   this._detailInforData['fillRate'].value = this._detailInforData['fillRate'].value.replace('.',',');
    // }
    ////////////////////////////////////////// OLD METHOD SHOW ONLY FIELD IS HAVING VALUE //////////////////////////////////////////////
    // this._basicInforData = Basic.sortObjectByArray(this._data, this._basicInforFields);
    // this._detailInforData = Basic.diffenceBetweenObjects(this._data, this._basicInforData);
    // for (const [key, value] of Object.entries(this._basicInforData)) {
    //   this._basicInforData[key] = {
    //     value: value,
    //     name: key
    //   }
    //   for (let field of layerFields){ 
    //     if (key.toLowerCase() == field.code.toLowerCase()) {
    //       this._basicInforData[key] = {
    //         value: value,
    //         name: field.name,
    //         seqNumber: field.seqNum,
    //         dataType: field.dataType
    //       }
    //     }
    //     if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP")  delete this._basicInforData[key];
    //   }
    // }
    // for (const [key, value] of Object.entries(this._detailInforData)) {
    //   this._detailInforData[key] = {
    //     value: value,
    //     name: key
    //   }
    //   for (let field of layerFields){ 
    //     if (key.toLowerCase() == field.code.toLowerCase()) {
    //       this._detailInforData[key] = {
    //         value: value,
    //         name: field.name,
    //         seqNumber: field.seqNum,
    //         dataType: field.dataType
    //       }
    //     }
    //     if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP")  delete this._detailInforData[key];
    //   }
    // }
  } 

  checkConstraintFieldByAnother(parent: string, condition: string) :boolean{
    if (!parent) return true;
    else {
      let checkValueArr = [];
      if (Basic.checkValidJSONString(condition)) checkValueArr = JSON.parse(condition);
      if (!checkValueArr.length) return true;
      else {
        let bool = false;
        for (let val of checkValueArr) {
          if (this._data[Basic.lowercaseFirstLetter(parent)] && this._data[Basic.lowercaseFirstLetter(parent)].code === val) {
            bool = true;
            break;
          }
        }
        return bool;
      }
    }
  }


  checkAndFormatValue(data: PopupDataModel, value: string){
    if (data.dataType == "Date"){
      const [year, month, day] = value.split('-');
      return `${day}-${month}-${year}`;
    } else if (data.dataType == "DateTime") {
      const [date, time] = value.split(' ');
      const [year, month, day] = date.split('-');
      if (time) return `${time} ${day}-${month}-${year}`;
      else return `${day}-${month}-${year}`;
    } else if (['double', 'int', 'float', 'long'].includes(data?.dataType?.toLowerCase())) {
      const number = this.decimalPipe.transform(value, '1.0-10');
      return number;
    } else {
      return value;
    }
  }

  formatTextArea(text: string){
    return AutoFormProcess.formatTextArea(text);
  }

  formatDate(date: string){
    const [year, month, day] = date.split('-');
      return `${day}-${month}-${year}`;
  }

  checkType(value){
    return typeof value;
  }

  openLinkTable(title: string, tableCode: string, layerCode: string){
    this._popupExtend.openByUrl(title, tableCode, layerCode);
  }

  checkNotShowingField(field: string){
    if (this._notShowingFields.includes(field)) return false;
    else return true;
  }
  //#endregion

  //#region CRUD
  openDeleteModal(){
    this.title = "popup-info-modal-confirm_delete_title";
    this.subTitle = "popup-info-modal-confirm_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this._data);
  }

  deleteFeature($event){
    this.mapService.deleteFeatureFromLayer(this._layerCode, this._layerSubCode, $event.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("popup-info-modal-delete_success"));
        // publish add success to Main Component
        this.onDeleteFeature.emit({
          code: this._layerCode,
          subCode: this._layerSubCode
        })
        // remove modal and popup
        this.deleteModal.close();
        this.close();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })   
  }

  updateFeature(){
    this._popupExtend.close();
    this.onUpdateFeature.emit({
      layer: this.currentLayer,
      data: this._data,
      size: this._popupSize
    });
  }

  downloadExcel(){
    // this.mapService.downloadFeatureFromLayer(this._layerCode, this._layerSubCode, "").subscribe(rs => {
    //   let fileName = "downloadfile.xlsx"
    //       var newBlob = new Blob([rs], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64" });
          
    //       if (window.navigator && window.navigator.msSaveOrOpenBlob) {
    //           window.navigator.msSaveOrOpenBlob(newBlob, fileName);
    //           return;
    //       }
          
    //       const data = window.URL.createObjectURL(newBlob);
          
    //       var link = document.createElement('a');
    //       link.href = data;
    //       link.download = fileName;

    //       link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
          
    //       setTimeout(function () {
    //           window.URL.revokeObjectURL(data);
    //           link.remove();
    //       }, 100);
    // }, error => {
    //    this.toast.error(error.message);
    // }) 
  }
  //#endregion

  //#region Link Table
  openLinkTableModal(child: ChildTableModel) {
    this._linkTableModal.open(child, this._data, this.currentLayer);
  }

  onActionLinkTable() {
    this.reloadPopupData();
  }

  processAndRenderColorAndIcon(child: ChildTableModel){
    let icon = "mdi mdi-file-table-box";
    let color = "success";

    if (child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-alert-outline";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("sản lượng")) {
      icon = "mdi mdi-weight-kilogram";
      color = "primary";
    }

    if (child.name.toLowerCase().includes("thiết bị") && child.name.toLowerCase().includes("sự cố")) {
      icon = "mdi mdi-fire-extinguisher";
      color = "danger";
    }

    if (child.name.toLowerCase().includes("chi tiết")) {
      icon = "mdi mdi-order-alphabetical-ascending";//mdi-information-outline
      color = "success";
    }

    if (child.name.toLowerCase().includes("doanh thu")) {
      icon = "mdi mdi-currency-usd";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("doanh nghiệp thuộc cụm")) {
      icon = "mdi mdi-office-building";
      color = "danger";
    }

    if (child.name.toLowerCase().includes("biến động")) {
      icon = "mdi mdi-chart-areaspline";
      color = "success";
    }

    if (child.name.toLowerCase().includes("biến động doanh nghiệp")) {
      icon = "mdi mdi-chart-box";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("quản lý theo năm")) {
      icon = "mdi mdi-av-timer";
      color = "warning";
    }

    if (child.name.toLowerCase().includes("kho chứa")) {
      icon = "mdi mdi-diving-scuba-tank-multiple";
      color = "info";
    }
    // Huấn luyện kỹ thuật an toàn VLNCN
    if (child.name.toLowerCase().includes("an toàn")) {
      icon = "mdi mdi-security";
      color = "success";
    }

    child["iconCode"] = icon;
    child["btnColor"] = color;

    return child;
  }
  //#endregion

  //#region 
  redirectToAttachFile(){
    // const businessCode = this._data.businessCode ? this._data.businessCode : this._data.code;
    const businessCode = this._data.code;
    const objClassCode = this.currentLayer?.code ?? '';
    // const url = `/digitized-records/detail?page=1&sortOrder=asc&sortBy=id&searchKey=&typeCode=file&businessCode=${businessCode}`;
    const url = `/digitized-records?docPage=1&sortOrder=asc&sortBy=id&businessCode=${businessCode}&objClassCode=${objClassCode}`;
    window.open(url, '_blank');
  }
  //#endregion

  handleShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    const message = this.translate.instant('global_share_copy_link_success');
    this.toast.success(message);
  }
}


