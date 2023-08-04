import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { MailService } from '@app/pages/system-management/shared/services/mail.service';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { DashboardModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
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

  formGroup: FormGroup;
  get id() {
    return this.formGroup.get('id');
  }
  get code() {
    return this.formGroup.get('code');
  }
  get name() {
    return this.formGroup.get('name');
  }
  get role() {
    return this.formGroup.get('role');
  }

  dataId: string;
  listPermissionGroup: GroupPermissionModel[] = [];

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
    private _reportFormService: ReportFormService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getListPermissionGroup();
    this.formGroup = new FormGroup({
      id: new FormControl(this.dataId),
      code: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      role: new FormControl('', [Validators.required]),
    });

    if (this.dataId) this._loadData();
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this._back();
  }

  handleSubmit($event) {
    const form = this.formGroup.value;
    if (!this.dataId) {
      const data = form as DashboardModel;
      data.id = this._reportFormService.generateGUID();
      this._create(data);
    } else {
      const data = form as DashboardModel;
      this._update(this.dataId, data);
    }

    // if (this.isCreatePage) {
    //   let data = {
    //     address: form.address,
    //     password: AES.encode(form.password),
    //     host: form.protocol + '.' + form.host,
    //     port: form.port,
    //   } as CreateMailModel;
    //   this._create(data);
    // } else {
    //   let data = {
    //     address: form.address,
    //     host: form.protocol + '.' + form.host,
    //     port: form.port,
    //   } as UpdateMailModel;
    //   this._update(this.mailId, data);
    // }
  }

  handleSelectPermissionGroup($event) {
    const data = $event.data;
    if (!data) return;

    this.role.setValue(data);
  }

  //#endregion

  //#region Data

  private _loadData() {
    const data = this._pubSubService.getDashboardById(this.dataId);
    this.formGroup.setValue(data);

    // this._mailService.getMailDetail(this.mailId).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.mailDetail = result.data;
    //       this.formGroup.setValue({
    //         address: this.mailDetail.address,
    //         host: this._mailService.renameHost(this.mailDetail.host),
    //         port: this.mailDetail.port,
    //         protocol: this._mailService.renameProtocol(this.mailDetail.host),
    //       });
    //     } else {
    //       if (!this._authService.checkInvalidResponse(result))
    //         this._toastService.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this._toastService.error(error.message);
    //   }
    // );
  }

  private _getListPermissionGroup() {
    this._permissionService.GP_getList('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPermissionGroup = result.data;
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

  private _create(data: DashboardModel) {
    this._pubSubService.onInsertDashboard(data);
    this._back();

    // this._mailService.createMail(data).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this._toastService.success(
    //         this._translateService.instant('mail-create_success')
    //       );
    //       this._back();
    //     } else {
    //       if (!this._authService.checkInvalidResponse(result))
    //         this._toastService.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this._toastService.error(error.message);
    //   }
    // );
  }

  private _update(id: string, data: DashboardModel) {
    this._pubSubService.onUpdateDashboard(data);
    this._back();

    // this._mailService.updateMail(id, data).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this._toastService.success(
    //         this._translateService.instant('mail-update_success')
    //       );
    //       this._back();
    //     } else {
    //       if (!this._authService.checkInvalidResponse(result))
    //         this._toastService.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this._toastService.error(error.message);
    //   }
    // );
  }

  //#endregion

  //#region Method

  private _back() {
    // this._basicService.backToPreviousPage('dashboard/list');
    this._routerService.navigate(['dashboard/list'], { queryParams: {} });
  }

  //#endregion
}
