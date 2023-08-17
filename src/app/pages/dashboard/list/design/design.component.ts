import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ConfigurationModalComponent } from './configuration-modal/configuration-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';
import { _PermissionModel } from '@app/pages/system-management/shared/models/permission.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjClassModel } from '@app/shared/models/user-permission.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { PopupConfig } from '@app/reused/shared/config/popup.config';

@Component({
  selector: 'app-design',
  templateUrl: './design.component.html',
  styleUrls: ['./design.component.scss'],
})
export class DesignComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfigurationModalComponent)
  _createModal: ConfigurationModalComponent;

  //#endregion

  //#region Constant

  private readonly DATA_TYPE: string = 'double,int';

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] = [
    ...PopupConfig.notShowingEditorFields,
    'icon',
    'datasource',
    'dashboard',
  ];

  isShowLoading: boolean = false;
  dashboardId: string = '';
  dashboardCode: string = '';
  permissionGroupId: string = '';

  selectedObjClass: ObjClassModel;
  selectedObjField: ObjectFieldModel;
  listObjClass: ObjClassModel[] = [];
  listObjFieldComponent: ObjectFieldModel[] = [];
  listObjField: ObjectFieldModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _routerService: Router,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _permissionService: PermissionService,
    private _pubSubService: PubSubService,
    private _layerListService: LayerListService,
    private _dashboardService: DashboardService,
    private _cdRef: ChangeDetectorRef
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dashboardCode = params.dashboardCode;
    });
    this._activatedRoute.queryParams.subscribe((params) => {
      this.dashboardId = params.dbId;
      this.permissionGroupId = params.pgId;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadPermissionByGroup();
    this._loadListObjFieldComponent();
  }

  //#endregion

  //#region Event

  handleCreateSubmit($event) {
    const data = $event;
    this._create(data);
  }

  handleUpdateSubmit($event) {
    const data = $event;
    this._update(data.id, data);
  }

  handleSelectObjClass($event) {
    this.selectedObjClass = $event;
    this._cdRef.detectChanges();
    if (!this.selectedObjClass) return;
    this._getListObjectField(
      this.selectedObjClass?.code ?? '',
      this.selectedObjClass?.subCode ?? '',
      '',
      this.DATA_TYPE
    );
  }

  handleOpenCreateModal() {
    const modalTitle = 'Tạo mới đối tượng Dashboard';
    const title = '';
    const subTitle = '';
    this._createModal.open(modalTitle, title, subTitle, '');
  }

  handleOpenUpdateModal(item) {
    const modalTitle = 'Chỉnh sửa đối tượng Dashboard';
    const title = '';
    const subTitle = '';
    this._createModal.open(modalTitle, title, subTitle, item.id, item);
  }

  handleBack($event) {
    this._back();
  }

  //#endregion

  //#region Data

  private _loadPermissionByGroup() {
    const groupId = this.permissionGroupId;
    if (!groupId) return;
    this._permissionService.Perm_getListByGroupPermission(groupId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const listPermission = result.data as _PermissionModel[];
          this.listObjClass = listPermission.map(
            (permission) => permission.objClass
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _loadListObjFieldComponent() {
    this._layerListService.getLayerFields('Component', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjFieldComponent = result.data;
          this.listObjFieldComponent = this.listObjFieldComponent.filter(
            (objField) =>
              !this._notShowingEditorFields?.includes(
                objField?.code?.toLowerCase()
              )
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _create(data) {
    this._dashboardService.createComponent(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this._pubSubService.onReloadRemoteListComponent();
          this._createModal.close();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _update(id: string, data) {
    this._dashboardService.updateComponent(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this._pubSubService.onReloadRemoteListComponent();
          this._createModal.close();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getListObjectField(
    layerCode: string,
    layerSubCode: string,
    searchKey: string,
    dataType: string
  ) {
    this._layerListService
      .getLayerFieldsByDataType(layerCode, layerSubCode, searchKey, dataType)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data as ObjectFieldModel[];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  private _back() {
    this._routerService.navigate(['dashboard/list'], { queryParams: {} });
  }

  //#endregion
}
