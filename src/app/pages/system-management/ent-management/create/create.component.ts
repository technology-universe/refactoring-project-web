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
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { RoleInfoModalComponent } from '@reused/role-info-modal/role-info-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Constant } from '@app/core/constant/AnyConstant';
import { BasicService } from '@core/services/basic/basic.service';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import { GenderService } from '@app/pages/category/shared/services/gender-category.service';
import {AdministrativeUnitService} from '@app/pages/category/shared/services/administrative-unit.service';
import { fromEventPattern } from 'rxjs';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  userDetail: UsersModel;
  userId: string;
  //show/hide pass
  isShowPassword: boolean = false;
  //check url
  activeUrl: string = '';
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;
  //date to check birthday
  today: Date = new Date();
  //change avt modal
  @ViewChild(ChangeAvatarModalComponent) changeAvtModal;
  //role infor modal
  @ViewChild(RoleInfoModalComponent) roleInforModal;
  isPOCEnvironment: boolean = false;
  genders: any[] = [];
  //Trong class CreateComponent thêm biến để lưu danh sách tỉnh/thành phố
  provinces: any[] = [];
  // Thêm vào component class
  hasDomainId: boolean = false;
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private userService: UserService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    private genderService: GenderService,
    private administrativeUnitService: AdministrativeUnitService // Thêm service Province
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.userId = params.id;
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
    this.isPOCEnvironment = this.basicService.isPOCEnvironment();
    this.actionFormGroup = new FormGroup({
      username: new FormControl('', [Validators.required, Validator.Username]),
      password: new FormControl('', [Validators.required, Validator.Password]),
      firstName: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.TextValidator,
      ]),
      lastName: new FormControl('', [
        Validators.required,
        Validators.maxLength(50),
        Validator.TextValidator,
      ]),
      email: new FormControl('', [
        Validators.required,
        Validator.EmailValidator,
      ]),
      phone: new FormControl('', [Validator.PhoneValidator]),
      secondPhone: new FormControl('', [Validator.PhoneValidator]),
      avatarUrl: new FormControl('', [
        Validators.maxLength(500),
        Validator.AvatarUrlValidator,
      ]),
      address: new FormControl('', [
        Validators.maxLength(500),
        Validator.TextValidator,
      ]),
      birthday: new FormControl('', []),
      gender: new FormControl(undefined, []),
      province: new FormControl(null, []), // thêm trường province
    });
    this.getAllGenders();
    this.getAllProvinces(); // Gọi hàm load danh sách tỉnh/thành phố
  }

  get username() {
    return this.actionFormGroup.get('username');
  }
  get password() {
    return this.actionFormGroup.get('password');
  }
  get firstName() {
    return this.actionFormGroup.get('firstName');
  }
  get lastName() {
    return this.actionFormGroup.get('lastName');
  }
  get email() {
    return this.actionFormGroup.get('email');
  }
  get phone() {
    return this.actionFormGroup.get('phone');
  }
  get secondPhone() {
    return this.actionFormGroup.get('secondPhone');
  }
  get avatarUrl() {
    return this.actionFormGroup.get('avatarUrl');
  }
  get address() {
    return this.actionFormGroup.get('address');
  }
  get birthday() {
    return this.actionFormGroup.get('birthday');
  }
  get gender() {
    return this.actionFormGroup.get('gender');
  }
  // Thêm getter cho control mới
  get province() {
    return this.actionFormGroup.get('province');
  }
  // 6. Thêm hàm load danh sách tỉnh/thành phố
  getAllProvinces() {
    this.administrativeUnitService.getProvince('name', 'asc', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.provinces = result.data;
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
  disabledCreateButton() {
    if (
      this.firstName.valid &&
      this.lastName.valid &&
      this.email.valid &&
      this.password.valid &&
      this.username.valid &&
      (!this.phone.value || (this.phone.value && this.phone.valid)) &&
      (!this.secondPhone.value ||
        (this.secondPhone.value && this.secondPhone.valid)) &&
      (!this.avatarUrl.value ||
        (this.avatarUrl.value && this.avatarUrl.valid)) &&
      (!this.address.value || (this.address.value && this.address.valid)) &&
      (!this.birthday.value ||
        (this.birthday.value && !this.isSelectFutureDate(this.birthday.value)))
    )
      return false;
    else return true;
  }

  disabledEditButton() {
    if (
      this.firstName.valid &&
      this.lastName.valid &&
      this.email.valid &&
      (!this.phone.value || (this.phone.value && this.phone.valid)) &&
      (!this.secondPhone.value ||
        (this.secondPhone.value && this.secondPhone.valid)) &&
      (!this.avatarUrl.value ||
        (this.avatarUrl.value && this.avatarUrl.valid)) &&
      (!this.address.value || (this.address.value && this.address.valid)) &&
      (!this.birthday.value ||
        (this.birthday.value && !this.isSelectFutureDate(this.birthday.value)))
    )
      return false;
    else return true;
  }

  checkUrl() {
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes('/create')) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  loadData() {
    this.userService.getUserDetail(this.userId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.userDetail = result.data;
          // Kiểm tra domainId
          this.hasDomainId = this.userDetail.domainId !== "00000000-0000-0000-0000-000000000000";
          this.actionFormGroup.setValue({
            username: '',
            password: '',
            firstName: this.userDetail.firstName
              ? this.userDetail.firstName
              : '',
            lastName: this.userDetail.lastName ? this.userDetail.lastName : '',
            phone: this.userDetail.phone ? this.userDetail.phone : '',
            secondPhone: this.userDetail.secondPhone
              ? this.userDetail.secondPhone
              : '',
            email: this.userDetail.email ? this.userDetail.email : '',
            avatarUrl: this.userDetail.avatarUrl
              ? this.userDetail.avatarUrl
              : '',
            address: this.userDetail.address ? this.userDetail.address : '',
            birthday: this.userDetail.birthday ? this.userDetail.birthday : '',
            gender:
              this.genders?.find(
                (item) => this.userDetail.gender?.id === item.id
              ) ?? null,
            province: this.provinces?.find((item) => this.userDetail?.domainId == item.id) ?? null,
          });
          if (
            !this.isPOCEnvironment &&
            this.userDetail?.restrictStatus?.code === RestrictStatusType.Limit
          ) {
            this.actionFormGroup.disable();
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

  back() {
    this.basicService.backToPreviousPage('system-management/enterprise');
  }

  submit() {
    const form = this.actionFormGroup.value;
    if (this.isCreatePage) {
      let data: CreateUserModel;
      data = {
        username: form.username.toLowerCase(),
        password: this.authService.encryptedPassword(form.password),
        firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
        lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
        email: form.email.toLowerCase(),
        birthday: form.birthday ? form.birthday : null,
        address: form.address
          ? Basic.trimAndRemoveDoubleSpace(form.address)
          : null,
        avatarUrl: form.avatarUrl ? form.avatarUrl : null,
        phone: form.phone ? form.phone : null,
        secondPhone: form.secondPhone ? form.secondPhone : null,
        gender: form.gender,
        department: null,
        position: null,
        role: {
          code: 'ENTERPRISE',
        },
        status: {
          code: '1',
        },
      };
      this.createUser(data);
    } else {
      let data: UpdateUserModel;
      data = {
        appliedFields: Constant.APPLIES_NULL_EDIT_USER_FIELDS_FOR_ADMIN,
        firstName: Basic.trimAndRemoveDoubleSpace(form.firstName),
        lastName: Basic.trimAndRemoveDoubleSpace(form.lastName),
        email: form.email.toLowerCase(),
        birthday: form.birthday ? form.birthday : null,
        address: form.address
          ? Basic.trimAndRemoveDoubleSpace(form.address)
          : null,
        avatarUrl: form.avatarUrl ? form.avatarUrl : null,
        phone: form.phone ? form.phone : null,
        secondPhone: form.secondPhone ? form.secondPhone : null,
        gender: form.gender,
        department: null,
        position: null,
      };
      // Chỉ cập nhật domainId khi giá trị hiện tại là null
      if (this.userDetail && this.userDetail.domainId === "00000000-0000-0000-0000-000000000000" && form.province) {
        data.domainId = form.province.id;
      }
      this.updateUser(this.userId, data);
    }
  }

  togglePassword() {
    this.isShowPassword = !this.isShowPassword;
  }
  //create user
  createUser(data: CreateUserModel) {
    this.userService.createEnterpriseUser(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-create-success'));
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
  //update user
  updateUser(id: string, data: UpdateUserModel) {
    this.userService.updateUser(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-edit-success'));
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

  getAllGenders() {
    this.genderService.getAllGenders().subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.genders = result.data;
        this.checkUrl();
        if (!this.isCreatePage && this.userId) {
          this.loadData();
        }
      }
    });
  }

  openChangeAvtModal() {
    if (
      !this.isPOCEnvironment &&
      this.userDetail?.restrictStatus?.code === RestrictStatusType.Limit
    )
      return;
    this.changeAvtModal.open();
  }

  openRoleInforModal() {
    this.roleInforModal.open();
  }

  submitChangeAvt($event) {
    if ($event) {
      this.actionFormGroup.controls.avatarUrl.setValue($event);
      this.changeAvtModal.close();
    }
  }

  isSelectFutureDate(date: string) {
    const x = new Date(date);
    return x >= this.today;
  }
}
