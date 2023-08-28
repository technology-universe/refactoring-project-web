import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { MailService } from '@app/pages/system-management/shared/services/mail.service';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { DashboardModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorFields;

  dataId: string;
  data: DashboardModel;
  listObjField: ObjectFieldModel[] = [];
  listPermissionGroup: GroupPermissionModel[] = [];
  _returnData: object = {};

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _mailService: MailService,
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _basicService: BasicService,
    private _permissionService: PermissionService,
    private _pubSubService: PubSubService,
    private _reportFormService: ReportFormService,
    private _layerListService: LayerListService,
    private _dashboardService: DashboardService,
    private _toastrService: ToastrService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleBack($event) {
    this._back();
  }

  handleSubmit($event) {
    const requirementData = this.checkDataRequirement();
    if (requirementData.isValid) {
      const data = this.getFormData() as DashboardModel;
      if (!this.dataId) {
        this._create(data);
      } else {
        this._update(this.dataId, data);
      }
    } else {
      const fields = requirementData.invalidFields.join(', ');
      this._toastService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields('Dashboard', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingEditorFields?.includes(
                objField?.code?.toLowerCase()
              )
          );
          if (this.dataId) this._getDashboardById();
          else this.filterNotInputFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _getDashboardById() {
    this._dashboardService.getDashboardById(this.dataId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = result.data;
          this.filterNotInputFields();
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

  private _create(data: DashboardModel) {
    this._dashboardService.createDashboard(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_create_success')
          );
          this._back();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _update(id: string, data: DashboardModel) {
    this._dashboardService.updateDashboard(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_update_success')
          );
          this._back();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  private _back() {
    this._routerService.navigate(['dashboard/list'], { queryParams: {} });
  }

  filterNotInputFields() {
    const isCreatePage = !this.dataId;
    this._returnData = AutoFormProcess.FormatToShowing(
      this.data,
      isCreatePage,
      this.listObjField,
      this._notShowingEditorFields,
      true
    );
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['PermissionGroup'] =
      this._returnData?.['PermissionGroup']?.object ?? data['PermissionGroup'];
    return data;
  }

  checkDataRequirement() {
    const result = AutoFormProcess.checkDataRequirement(this._returnData);
    return result;
  }

  //#endregion
}
