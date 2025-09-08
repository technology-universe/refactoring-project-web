import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { UserService } from '../../shared/services/user.service';
import {
  UsersModel,
  CreateUserModel,
  UpdateUserModel,
} from '../../shared/models/user.model';
import { RoleModel } from '@shared/models/auth.model';
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { RoleInfoModalComponent } from '@reused/role-info-modal/role-info-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Constant } from '@app/core/constant/AnyConstant';
import { BasicService } from '@core/services/basic/basic.service';
import { LgspService } from '../../shared/services/lgsp.service';
import { AdministrativeUnitService } from '../../../category/shared/services/administrative-unit.service';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
@Component({
  selector: 'app-create-lgsp',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  lgspDetail: any;
  lgspId: string;
  listTypes: any;
  listProvince: ProvinceModel[] = [];
  //show/hide pass
  isShowPassword: boolean = false;
  //check url
  activeUrl: string = '';
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;
  //limitRequest
  isCollapsed = true;
  onLimit: boolean = false;
  listTypeLimitRequest: any;
  //date to check birthday
  today: Date = new Date();
  //change avt modal
  @ViewChild(ChangeAvatarModalComponent) changeAvtModal;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private lgspService: LgspService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    private adminService: AdministrativeUnitService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.lgspId = params.id;
    });
    this.routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this.activeUrl = val.url;
        if (this.activeUrl.includes('/create')) this.isCreatePage = true;
        else this.isCreatePage = false;
      }
    });
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      code: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.CodeValidator,
      ]),
      name: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.TextValidator,
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.EmailValidator,
      ]),
      startDate: new FormControl(this.getCurrentDate(), [Validators.required]),
      expiredDate: new FormControl('', [Validators.required]),
      limitRequest: new FormControl(100, [
        Validators.required,
        Validator.NumberValidator,
      ]),
      typeLimit: new FormControl('UNLIMIT', [
        Validators.required,
        Validators.maxLength(50),
        Validator.CodeValidator,
      ]),
      ip: new FormControl('', [Validators.required, Validator.UrlValidator]),
      provinceCode: new FormControl('', [Validators.required]),
      note: new FormControl('', []),
      type: new FormControl('', [Validators.required]),
      status: new FormControl('', [Validators.required]),
    });
    this.getListProvince();
    this.getListType();
    this.getListTypeLimitRequest();
    this.checkUrl();
    if (!this.isCreatePage && this.lgspId) {
      this.loadData();
    }
  }

  getCurrentDate() {
    return new Date().toISOString().split('T')[0];
  }

  get typeLimit() {
    return this.actionFormGroup.get('typeLimit');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get email() {
    return this.actionFormGroup.get('email');
  }
  get startDate() {
    return this.actionFormGroup.get('startDate');
  }
  get expiredDate() {
    return this.actionFormGroup.get('expiredDate');
  }
  get limitRequest() {
    return this.actionFormGroup.get('limitRequest');
  }
  get note() {
    return this.actionFormGroup.get('note');
  }
  get ip() {
    return this.actionFormGroup.get('ip');
  }
  get provinceCode() {
    return this.actionFormGroup.get('provinceCode');
  }
  get status() {
    return this.actionFormGroup.get('status');
  }
  get type() {
    return this.actionFormGroup.get('type');
  }

  disabledCreateButton() {
    if (this.actionFormGroup.valid) return false;
    else return true;
  }

  disabledEditButton() {
    if (this.actionFormGroup.valid) return false;
    else return true;
  }

  checkUrl() {
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes('/create')) {
      this.isCreatePage = true;
    } else this.isCreatePage = false;
  }

  loadData() {
    this.lgspService.getLGSPById(this.lgspId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.lgspDetail = result.data;
          this.actionFormGroup.setValue({
            code: this.lgspDetail.code ? this.lgspDetail.code : '',
            name: this.lgspDetail.name ? this.lgspDetail.name : '',
            email: this.lgspDetail.email ? this.lgspDetail.email : '',
            startDate: this.lgspDetail.startDate
              ? this.lgspDetail.startDate
              : '',
            expiredDate: this.lgspDetail.expiredDate
              ? this.lgspDetail.expiredDate
              : '',
            limitRequest: this.lgspDetail.limitRequest
              ? this.lgspDetail.limitRequest
              : '',
            typeLimit:
              this.lgspDetail.limitRequest != '-1' ? 'LIMIT' : 'UNLIMIT', //Update soon
            note: this.lgspDetail.note ? this.lgspDetail.note : '',
            status: this.lgspDetail.status.code == '1' ? '1' : '0',
            type: this.lgspDetail.type.code ? this.lgspDetail.type.code : '',
            ip: this.lgspDetail.ip ? this.lgspDetail.ip : '',
            provinceCode: this.lgspDetail.provinceCode
              ? this.lgspDetail.provinceCode
              : '',
          });

          if (this.actionFormGroup.controls['limitRequest'].value != '-1') {
            this.onLimit = true;
            this.isCollapsed = false;
          } else {
            this.onLimit = false;
            this.isCollapsed = true;
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getListProvince() {
    this.adminService.getProvince('code', 'asc', '').subscribe(
      (data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.listProvince = result['data'];
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getListType() {
    this.lgspService.getType().subscribe(
      (data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.listTypes = result.data;
          // let type_default ={
          //   code:'',
          //   name: this.translate.instant('lgsp-select_type')
          // }
          // this.listTypes.unshift(type_default);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  getListTypeLimitRequest() {
    this.lgspService.getTypeLimitRequest().subscribe(
      (data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.listTypeLimitRequest = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  back() {
    this.basicService.backToPreviousPage('system-management/lgsp');
  }
  onSelectTypeLimit(eventSelectLimit) {
    if (eventSelectLimit == 'UNLIMIT') {
      this.onLimit = false;
      if (!this.actionFormGroup.controls['limitRequest'].valid) {
        this.actionFormGroup.controls['limitRequest'].setValue('100');
      }
      this.isCollapsed = true;
    } else if (eventSelectLimit == 'LIMIT') {
      this.onLimit = true;
      this.isCollapsed = false;
      if (this.actionFormGroup.controls['limitRequest'].value == '-1') {
        this.actionFormGroup.controls['limitRequest'].setValue('100');
      }
    }
  }
  changeLimit(typeLimit: string) {
    if (typeLimit == 'UNLIMIT') {
      this.onLimit = false;
      if (!this.actionFormGroup.controls['limitRequest'].valid) {
        this.actionFormGroup.controls['limitRequest'].setValue('100');
      }
      this.isCollapsed = true;
    } else {
      this.onLimit = true;
      this.isCollapsed = false;
    }
  }

  isFormInvalid() {
    if (
      this.isCreatePage &&
      this.getCurrentDate() > this.actionFormGroup.get('startDate').value
    ) {
      this.toast.error('Chỉ được phép chọn Ngày bắt đầu từ hôm nay trở đi!');
      return true;
    }

    if (
      this.actionFormGroup.get('startDate').value >
      this.actionFormGroup.get('expiredDate').value
    ) {
      this.toast.error('Vui lòng chọn Ngày bắt đầu nhỏ hơn Ngày hết hạn!');
      return true;
    }

    if (this.actionFormGroup.invalid) {
      this.toast.error('Vui lòng nhập đầy đủ thông tin!');
      return true;
    }
    return false;
  }
  submit() {
    if (this.isFormInvalid()) {
      return;
    }
    const form = this.actionFormGroup.value;
    let data = {
      code: Basic.trimAndRemoveDoubleSpace(form.code),
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      email: Basic.trimAndRemoveDoubleSpace(form.email),
      startDate: form.startDate ? form.startDate : null,
      expiredDate: form.expiredDate ? form.expiredDate : null,
      note: form.note ? form.note : '', //null -> lỗi
      ip: form.ip ? form.ip : null,
      provinceCode: form.provinceCode ? form.provinceCode : null,
      province:
        this.listProvince.find(
          (province) => form.provinceCode === province.code
        ) ?? null,
      limitRequest: this.onLimit ? form.limitRequest : '-1', // update soon
      status: {
        code: form.status == '1' ? '1' : '0',
      },
      type: this.listTypes.find(type => type.code === form.type),
    };
    if (this.isCreatePage) {
      this.createLGSP(data);
    } else {
      this.updateLGSP(this.lgspId, data);
    }
  }

  //create LGSP
  createLGSP(data: any) {
    this.lgspService.createLGSP(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('lgsp-create-success'));
          this.routerService.navigate(['system-management/lgsp'], {
            queryParams: {},
          });
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //update LGSP
  updateLGSP(id: string, data: any) {
    this.lgspService.updateLGSP(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('lgsp-edit-success'));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
}
