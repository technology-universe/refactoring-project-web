import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { CapacityManagDomesticModel, BaseEntModel, SupportedForeignModel } from '../../../shared/models/extended-data.model';
import { CreateLinkDataComponent } from './create-link-data/create-link-data.component';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
  providers: [DecimalPipe]
})
export class DetailComponent implements OnInit {
  dataId: string = "";
  showingData: SupportedForeignModel = new SupportedForeignModel;
  currentObjFields: LayerFieldsModel[] = [];
  baseEntData: BaseEntModel = new BaseEntModel;
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = "";

  linkCode: string = "CapacityManagForeign";
  linkLayer: LayerListModel = new LayerListModel;
  listLinkData: CapacityManagDomesticModel[] = [];
  selectionLinkYear: number = null;
  selectionLinkData: CapacityManagDomesticModel = new CapacityManagDomesticModel;
  linkObjFields: LayerFieldsModel[] = [];
  @ViewChild(CreateLinkDataComponent) _actionLink: CreateLinkDataComponent;
  @ViewChild(ConfirmModalComponent) _deleteLinkModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;

  isShowLoading: boolean = false;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  constructor(private extendedDataService: ExtendedDataService, private extendedManagementService: ExtendedManagementService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private userPermService: UserPermissionService, private decimalPipe: DecimalPipe) { 
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/detail/"+this.dataId, "");
    })
  }

  ngOnInit(): void {
    this.loadData(this.extendedCode, this.dataId);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadData(layerCode: string, id: string) {
      this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.loadObjClassData();
          this.getBaseEntByCode(this.showingData.code);
          this.loadObjFieldsData();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      })

  }

  getBaseEntByCode(code: string){
    this.extendedManagementService.getBaseEntByBusinessCode(code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.baseEntData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjClassData(){
    this.extendedDataService.getExtendedObjClassByCode(this.linkCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.linkLayer = result.data[0] as LayerListModel;
        if (this.checkPermission(this.linkLayer, this._permissionViewType)) this.getListLinkDataByCode(this.linkCode, this.showingData.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data;
        this.setValue();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

    this.extendedDataService.getListObjFieldsByCode(this.linkCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.linkObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields){
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  isShowData(key: string){
    let notShowingData = ["Id", "Code", "Name", "Address", "PhoneNumber", "Email", "Website", "CreatedAt", "UpdatedAt", "Status", "StatusUpdAt"];
    if (notShowingData.includes(key)) return false;
    else return true;
  }

  setValue(){
    for (let item of this.currentObjFields){
      for (const [key, value] of Object.entries(this.showingData)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  checkType(data){
    return typeof data;
  }

  back(){
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  //#region child table
  getListLinkDataByCode(linkCode: string, code: string) {
    this.extendedDataService.getListLinkDataByCode(linkCode, code, "desc", "year").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectionLinkData = new CapacityManagDomesticModel;
        this.selectionLinkYear = null;
        this.listLinkData = result.data;
        if (this.listLinkData[0]) {
          this.selectionLinkData = this.listLinkData[0];
          this.selectionLinkYear = this.selectionLinkData.year ? this.selectionLinkData.year : null;
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  isShowLinkData(key: string){
    let showingData = ["year", "exportturnover", "outputyear"];
    if (showingData.includes(key.toLowerCase())) return true;
    else return false;
  }

  renderLinkNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.linkObjFields){
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  onSelectionListLink($event){
    this.selectionLinkYear = parseFloat($event.target.value);
    for (let data of this.listLinkData){
      if (data.year == this.selectionLinkYear) {
        this.selectionLinkData = data;
        break;
      }
    }
  }

  reloadLinkData(){
    this.getListLinkDataByCode(this.linkCode, this.showingData.code);
    this.loadData(this.extendedCode, this.dataId);
  }

  createLink(){
    let data = new CapacityManagDomesticModel
    let type = "create";
    this._actionLink.open(type, this.showingData, data);
  }

  updateLink(){
    let type = "update";
    this._actionLink.open(type, this.showingData, this.selectionLinkData);
  }

  deleteLink(){
    this.title = "global_delete_title";
    this.subTitle = "global_delete_subtitle";
    this.modalType = "delete";
    this._deleteLinkModal.open(this.selectionLinkData.id)
  }

  submitDeleteLink(id: string) {
    this.extendedDataService.deleteData(this.linkCode, id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_delete_success"));
        this._deleteLinkModal.close();
        this.reloadLinkData();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  returnDisplayValue(item) {
    const dataType = item.dataType;
    const elementType = this.checkType(item.value);
    let value = '';
    if (['int', 'long', 'float', 'double'].includes(dataType)) {
      value = this.decimalPipe.transform(item.value, '1.0-10');
    } else if (elementType === 'string') {
      value = item.value;
    } else if (elementType === 'object') {
      value = item.value.name;
    }

    return value;
  }
  //#endregion
}
