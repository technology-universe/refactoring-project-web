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
import { CreateComponent } from './create/create.component';
import { MapModalComponent } from './tools/map-modal/map-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { ImportExcelComponent } from './tools/import-excel/import-excel.component';
import { DetailModalComponent } from './tools/detail-modal/detail-modal.component';
import { ChildsComponent } from './childs/childs.component';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MapService } from '@app/core/map/services/map.service';
import { ReportConfirmService } from '@app/pages/report-form/shared/services/report-confirm.service';
import { RefuseModalComponent } from './refuse-modal/refuse-modal.component';
import { DecimalPipe } from '@angular/common';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { saveAs } from 'file-saver';
import { ApproveStatusEnum } from '@app/shared/enums/approve-status.enum';
import { ConfirmationService } from 'primeng/api';
import { BusinessEntityService } from '@app/core/services/main/business-entity.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { appendTokenToUrl } from '@app/core/utils/token.util';

@Component({
  selector: 'link-table-mng',
  templateUrl: './link-table-mng.component.html',
  styleUrls: ['./link-table-mng.component.scss'],
  providers: [DecimalPipe, ConfirmationService]
})
export class LinkTableMngComponent implements OnInit {

  @Input() centerPage:boolean;
  @Input() size: string;
  @Output() onActionLinkTable = new EventEmitter<object>();
  @ViewChild('linkTableMngModal') modal: any;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(MapModalComponent) _mapModal: MapModalComponent;
  @ViewChild(ChildsComponent) _childsMngModal: ChildsComponent;
  @ViewChild(ImportExcelComponent) _importExcelModal: ImportExcelComponent;
  @ViewChild(DetailModalComponent) _detailModal: DetailModalComponent;
  @ViewChild(ConfirmModalComponent) _actionModal: ConfirmModalComponent;
  @ViewChild(RefuseModalComponent) refuseModal;
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  modalType: string = "delete";

  readonly ApproveStatusEnum = ApproveStatusEnum;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  closeResult: string;
  modalReference: NgbModalRef;
  confirmData: any;

  parentData: any;
  usedCode: string = "";

  childData: ChildTableModel = new ChildTableModel;
  childLayer: LayerListModel = new LayerListModel;
  childFields: any[] = [];
  showingFields: any[] = [];
  // notShowingFields: string[] = ["code", "businesscode", "id", "createdat", "updatedat", "statusupdat", "shape", "objectid", "chemicaldangers"];
  notShowingFields: string[] = [];

  parentLayer: LayerListModel = new LayerListModel;
  showingData: any[] = [];
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";

  isShowLoading: boolean = false;
  isShowMap: boolean = false;
  refuseReason:string = '';
  censorshipStatusSub:string = 'CensorshipStatus'
  statusSub:string = 'Status'

  listApproveStatus: any[] = [];
  listSelectedApproveStatus: any[] = [];
  
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(
    public reportConfirmService: ReportConfirmService,
    private modalService: NgbModal,
    private toast: ToastrService,
    private translate: TranslateService,
    private layerListService: LayerListService,    
    private authService: AuthService,
    private mapService: MapService,
    private userPermService: UserPermissionService,
    private decimalPipe: DecimalPipe,
    private _confirmationService: ConfirmationService,
    private _businessEntityService: BusinessEntityService,
    private _fieldsService: FieldsService
    ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    this._loadApproveStatusList();
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  open(data: ChildTableModel, parentData: any, parentLayer: LayerListModel) {
    this.childData = new ChildTableModel;
    this.childLayer = new LayerListModel;
    this.isShowMap = false;
    this.childFields = [];
    this.showingFields = [];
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
        this.childFields = result.data;
        this.showingFields = this.childFields.filter(objField => objField?.componentUI && objField?.[ObjectFieldShowType.List]);
        this.customChildField();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  customChildField(){
    for (let field of this.childFields){
      if (field.code.toLowerCase() === "shape") this.isShowMap = true;
      if (this.notShowingFields.includes(field.code.toLowerCase()) || !field.componentUI) this.childFields = Basic.removeObj(this.childFields, field);
    }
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
    let returnData;
    let returnVal = "";
    for (const [key, value] of Object.entries(data)) {
      if (key.toLowerCase() === objField.code.toLowerCase()) returnData = value;
    } 
    if (returnData) {
      // let checkTypeReturnString = ["string", "double", "int", "number", "float"];
      if (["string"].includes(objField.dataType))  returnVal = returnData;
      if (["double", "int", "number", "float"].includes(objField.dataType))  returnVal = returnData;
      if (objField.componentUI == "TextArea") returnVal = AutoFormProcess.formatTextArea(returnData);
      if (objField.componentUI == "Combobox(SingleChoice)") returnVal = returnData.name;
      if (objField.componentUI == "Combobox(MultiChoice)") {
        if (returnData.length > 0) {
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
  
  checkStatus(data:any){
    if(data[Basic.lowercaseFirstLetter(this.censorshipStatusSub)]){
      return data[Basic.lowercaseFirstLetter(this.censorshipStatusSub)];
    }
    return '';
  }
  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.childData.code, this.usedCode, this.searchKey);
  }

  accept_reject(post:any, mode:string){
    if(mode == 'accept'){
      let data = {
        ListId: [post.id],
        Status: 1
      }
      this.reportConfirmService.updateListStatusReportConfirm(this.childData.code, this.childData.subCode, data).subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if(result.code == 0){
          this.toast.success(this.translate.instant("enterprise-report-form-accept-success"));
          this.loadData(this.childData.code, this.usedCode, this.searchKey);
        }else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }else if(mode == 'reject'){
      this.refuseModal.open(post.id)
    }
    
  }

  openRefuseConfirmModal($event){
    this.title = 'enterprise-report-form-reject-title';
    this.subTitle = $event.refuseReason ? 'enterprise-report-form-reject-subtitle' : 'enterprise-report-form-reject-noreason-subtitle';
    this.modalType = "update";
    this.refuseReason = $event.refuseReason;
    let data = {
      id : $event.id,
      type: 'reject'
    }
    this._actionModal.open(data);
  }

  create() {
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childData, "create", null, parent);
  }

  update(data){
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._createModal.open(this.childData, "update", data, parent);
  }

  openDelete(data){
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    let datadel = {
      id: data.id,
      type: 'delete',
    }
    this._actionModal.open(datadel)
  }

  onActionSuccess(){
    this.loadData(this.childData.code, this.usedCode, this.searchKey);
    this.onActionLinkTable.emit();
  }

  submit($event){
    if($event.type == 'delete'){
      this.delete($event.id);
    }else if($event.type == 'reject'){
      this.reject($event.id);
    }
  }

  reject(id:string){
    let data = {
      ListId: [id],
      Status: 2,
      RefuseReason: this.refuseReason
    }
    this.reportConfirmService.updateListStatusReportConfirm(this.childData.code, this.childData.subCode, data).subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if(result.code == 0){
        this.toast.success(this.translate.instant("enterprise-report-form-accept-success"));
        this.loadData(this.childData.code, this.usedCode, this.searchKey);
        this._actionModal.close();
        this.refuseModal.close();
      }else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  delete(id:string){
    this.mapService.deleteFeatureFromLayer(this.childData.code, this.parentLayer.subCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this.loadData(this.childData.code, this.usedCode, this.searchKey);
        this._actionModal.close();
        this.onActionLinkTable.emit();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  viewMap(data){
    const parent = {
      parentData: this.parentData,
      parentLayer: this.parentLayer,
    };
    this._mapModal.open(data.shape, this.childData, data, parent);
  }

  viewChild(childObjClassCode: string, data:any){
    let parentKeyValue = new KeyValueModel;
    if (childObjClassCode == "ChemicalDanger")
    parentKeyValue = {
      key: "tradeCode",
      value: data.tradeCode
    }
    if (childObjClassCode == "IndustrialClusterEntLog")
    parentKeyValue = {
      key: "entCode",
      value: data.entCode
    }
    this._childsMngModal.open(childObjClassCode, this.childData, parentKeyValue, this.parentData, this.parentLayer)
  }

  redirectToAttachFile(objClassCode, baseEnt){    
    // const businessCode = this._data.businessCode ? this._data.businessCode : this._data.code;
    const businessCode = baseEnt.taxCode;
    // const url = `/digitized-records/detail?page=1&sortOrder=asc&sortBy=id&searchKey=&typeCode=file&businessCode=${businessCode}`;
    const url = `/digitized-records?docPage=1&sortOrder=asc&sortBy=id&businessCode=${businessCode}&objClassCode=${objClassCode}`;
    window.open(url, '_blank');
  }

  //#region Import Excel && View Detail only for Chemical Detail 
  openImportExcelModal(){
    this._importExcelModal.open(this.childData, this.parentLayer);
  }

  openDetailModal(){
    this._detailModal.open(this.childData, this.parentData)
  }

  downloadFile(row) {
    if (row.fileName){
      saveAs(appendTokenToUrl(row.fileURL), row.fileName);
    } else {
      this.toast.error(this.translate.instant("global_attach_file_not_found"));
    }
  }

  private _loadApproveStatusList() {
    this._fieldsService
      .getStatusOfReportTemplate('DataApprovalStatus')
      .subscribe((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.listApproveStatus = result.data as any[];
          this.listSelectedApproveStatus = result.data as any[];
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      });
  }

  handleSendForApproval($event: Event, rs: any) {
    $event.stopPropagation();
    this._confirmationService.confirm({
      target: $event.target,
      message: 'Bạn có chắc chắn trình duyệt thông tin này không?',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Đồng ý',
      rejectLabel: 'Hủy',
      accept: () => {
        this._updateStatus({
          linkDataIds: [rs.id],
          status: this.listApproveStatus.find(
            (status) => status.code === ApproveStatusEnum.Pending.toString()
          ),
        });
      },
    });
  }

  private _updateStatus(data: any) {
    this._businessEntityService
      .updateBaseEntApproveDataVariationByOperator(data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.toast.success(result.message);
            this.loadData(this.childData.code, this.usedCode, this.searchKey);
          } else if (!this.authService.checkInvalidResponse(result)) {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }
  //#endregion
}
