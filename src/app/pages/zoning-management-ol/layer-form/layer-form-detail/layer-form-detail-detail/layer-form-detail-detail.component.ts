import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerFormDetailCreateComponent } from '../layer-form-detail-create/layer-form-detail-create.component';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { PopupConfig } from '@app/pages/zoning-management-ol/reused/popup-data/poup-data.config';
import { Basic } from '@core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management-ol/shared/services/layer-form.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
  selector: 'layer-form-detail-detail',
  templateUrl: './layer-form-detail-detail.component.html',
  styleUrls: ['./layer-form-detail-detail.component.scss']
})
export class LayerFormDetailDetailComponent implements OnInit {

  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LayerFormDetailCreateComponent) _planningDetailListCreateComponent;

  planningDetailList: any; //= this.service.sample
  isHidden: boolean = true;
  planningDetailId: string;
  planningCode: string;
  planningType: string;
  service: any;
  layerFields: LayerFieldsModel[] = [];
  listLeft: any[] = [];
  listRight: any[] = [];
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _showDetailPlanning: any[] = PopupConfig.showPlanning;
  layerCode: any;

  titleDetail: string;
  titleDelete: string;
  titleUpdate: string;
  subTitleDelete: string;
  notifyDeteleSuccess: string;
  modalType: string;
  listCareer: string;
  //check permission
  objClass: string = '';
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  _permissionCreateType: PermissionType = PermissionType.create;

  constructor(public toast: ToastrService,
    public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private authService: AuthService, private layerFormService: LayerFormService,
    private userPermService: UserPermissionService) {
  }

  ngOnInit(): void {
    this.layerFormService.childEventListner().subscribe(data => {
      this.isHidden = true;
    });
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    if (!objClass.id) return false;
    return this.userPermService.checkPermission(objClass, type)
  }

  getCurrentObjClass() {
    try {
      this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ObjClassModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
              this.currentObjClass = oc;
              break;
            }
          }
          if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  //#region event form
  back() {
    this.close();
  }

  open(data: any) {
    this.layerFields = [];
    this.listLeft = [];
    this.listRight = [];
    this.isHidden = false;
    this.planningDetailId = data.planningDetailId;
    this.service = data.service;
    this.titleDetail = data.titleDetail;
    this.titleUpdate = data.titleUpdate;
    this.subTitleDelete = data.subTitleDelete;
    this.layerFields = data.layerFields;
    this.notifyDeteleSuccess = data.notifyDeteleSuccess;
    this.objClass = data.layerCode;
    this.currentObjClass = data.currentObjClass;
    this.separateFields();
    this.getDetail(this.planningDetailId);
  }

  close() {
    this.isHidden = true;
    this.onClose.emit();
  }

  getDetail(id) {
    try {
      this.service.getDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planningDetailList = result.data;
          for (const [key, value] of Object.entries(this.planningDetailList)) {
            for (let field of this.listLeft) {
              if (key.toLowerCase() == field.code.toLowerCase()) {
                field.value = value;
              }
            }
            for (let field of this.listRight) {
              if (key.toLowerCase() == field.code.toLowerCase()) {
                field.value = value;
              }
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  edit() {
    this._planningDetailListCreateComponent.marketCode = this.planningDetailList.marketsCode;
    this._planningDetailListCreateComponent.typeMarket = this.planningDetailList.typeDetail.code;
    this._planningDetailListCreateComponent.marketId = this.planningDetailList.id;
    this._planningDetailListCreateComponent.open();
  }

  closePlanningDetailCreate() {
    this.getDetail(this._planningDetailListCreateComponent.marketId);
    this.planningType = this.planningDetailList.typeDetail.code;
  }

  delete() {
    // this.title = "zoning-management-market-det-confirmdelete_title";
    // this.subTitleDelete = "zoning-management-market-det-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open();
  }

  submit() {
    this.deleteModal.close();
    try {
      this.service.delete(this.planningDetailList.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('zoning-management-market-det-delete-success'));

          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  choseLocation() {
    this.choseLocationIndCltDetCre.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._planningDetailListCreateComponent.marketId = this.planningDetailList.id
    this._planningDetailListCreateComponent.unHide();
  }
  //#region event form

  //#region show planning detail
  separateFields() {
    let numSeparate = (this.layerFields.length - this.layerFields.length % 2) / 2;
    // remove field not show
    for (let i = 0; i < this.layerFields.length; i++) {
      if (!this.checkNotShowingField(this.layerFields[i].code)) {
        this.layerFields.splice(i, 1);
      }
    }
    for (let i = 0; i < numSeparate; i++) {
      this.listLeft.push(this.layerFields[i]);
    }
    for (let i = numSeparate; i < this.layerFields.length; i++) {
      this.listRight.push(this.layerFields[i]);
    }
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(Basic.lowercaseFirstLetter(field)) || this._notShowingFields.includes(field.toLocaleLowerCase())) return false;
    else return true;
  }

  isString(val): boolean { return typeof val == "string"; }

  isNumber(val): boolean { return ['int', 'long', 'float', 'double'].includes(val); }

  isShowDetailPlan(field) {
    let res = false;
    for (let check of this._showDetailPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
        res = true;
        break;
      }
    }
    return res;
  }

  getValuePlanning(field) {
    let res = '';
    for (let check of this._showDetailPlanning) {
      if (check.field.toLowerCase() == field.toLowerCase()) {
        res = check.value;
        break;
      }
    }
    return res;
  }
  //#endregion show planning detail

}
