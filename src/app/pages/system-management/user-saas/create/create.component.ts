import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Validator } from '@core/lib/validator';
import { UserService } from '../../shared/services/user.service';
import { RoleModel } from '@shared/models/auth.model';
import { ChangeAvatarModalComponent } from '@reused/change-avatar-modal/change-avatar-modal.component';
import { RoleInfoModalComponent } from '@reused/role-info-modal/role-info-modal.component';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { Constant } from '@app/core/constant/AnyConstant';
import { BasicService } from '@core/services/basic/basic.service';
import { RestrictStatusType } from '@app/shared/enums/restrict-status-type.enum';
import {
  CreateUserModel,
  UpdateUserModel,
  UsersModel,
} from '@app/pages/system-management/shared/models/user.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  userDetail: UsersModel;
  userId: string;
  domainId: string = '00000000-0000-0000-0000-000000000000';
  //show/hide pass
  isShowPassword: boolean = false;
  //check url
  activeUrl: string = '';
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;
  //list group
  listRoles: RoleModel[] = [];
  listPositions: RoleModel[] = [];
  listDepartments: RoleModel[] = [];
  //date to check birthday
  today: Date = new Date();
  //change avt modal
  @ViewChild(ChangeAvatarModalComponent) changeAvtModal;
  //role infor modal
  @ViewChild(RoleInfoModalComponent) roleInforModal;
  isPOCEnvironment: boolean = false;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private userService: UserService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.userId = params.id;
    });
    this.activatedRoute.queryParams.subscribe((params) => {
      this.domainId = params.domainId;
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
      gender: new FormControl('', []),
      role: new FormControl('', [Validators.required]),
      position: new FormControl('', []),
      department: new FormControl('', []),
    });
    this.checkUrl();
    this.getListRoles();
    this.getListPositions();
    this.getListDepartments();
    if (!this.isCreatePage && this.userId) {
      this.loadData();
    }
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
  get role() {
    return this.actionFormGroup.get('role');
  }
  get position() {
    return this.actionFormGroup.get('position');
  }
  get department() {
    return this.actionFormGroup.get('department');
  }

  disabledCreateButton() {
    if (
      this.firstName.valid &&
      this.lastName.valid &&
      this.email.valid &&
      this.password.valid &&
      this.username.valid &&
      this.role.valid &&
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
            gender: this.userDetail.gender ? this.userDetail.gender.code : '',
            role: this.userDetail.role ? this.userDetail.role.code : '',
            position: this.userDetail.position
              ? this.userDetail.position.code
              : '',
            department: this.userDetail.department
              ? this.userDetail.department.code
              : '',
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
    this.basicService.backToPreviousPage('system-management/user-saas');
  }

  submit() {
    const form = this.actionFormGroup.value;

    if (this.isWeakPassword(form)) {
      this.toast.error(
        'Mật khẩu không hợp lệ. Mật khẩu không được chứa thông tin trùng với dữ liệu của các trường dữ liệu khác hoặc có chứa dãy số đi liền nhau'
      );
      return;
    }

    if (this.isCreatePage) {
      let data: CreateUserModel;
      data = {
        username: form.username.toLowerCase(),
        password: this.authService.encryptedPassword(form.password),
        //password: form.password,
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
        gender: {
          code: form.gender ? form.gender : null,
        },
        role: this.listRoles.find(role => role.code === form.role),
        department: this.listDepartments.find(department => department.code === form.department),
        position: this.listPositions.find(position => position.code === form.position),
        status: {
          code: '1',
        },
        domainId: this.domainId,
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
        gender: {
          code: form.gender ? form.gender : null,
        },
        department: this.listDepartments.find(department => department.code === form.department),
        position: this.listPositions.find(position => position.code === form.position),
        domainId: this.domainId,
      };
      this.updateUser(this.userId, data);
    }
  }

  togglePassword() {
    this.isShowPassword = !this.isShowPassword;
  }

  //get list data
  getListRoles() {
    this.userService.getListRoles().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listRoles = result.data as RoleModel[];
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
  getListPositions() {
    this.userService.getListPositionsSaas(this.domainId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPositions = result.data as RoleModel[];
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
  getListDepartments() {
    this.userService.getListDepartmentsSaas(this.domainId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDepartments = result.data as RoleModel[];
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
  //create user
  createUser(data: CreateUserModel) {
    this.userService.createUser(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('user-create-success'));
          this.routerService.navigate(['system-management/user-saas'], {
            queryParams: { domainId: this.domainId},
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

  isWeakPassword(value: any) {
    const password = value.password?.toLowerCase();
    const username = value.username?.toLowerCase();
    const firstName = value.firstName?.toLowerCase();
    const lastName = value.lastName?.toLowerCase();
    const email = value.email?.toLowerCase();
    const phone = value.phone?.toLowerCase();
    const birthday = value.birthday?.toLowerCase() as string;
    const birthdayArray =
      birthday?.indexOf('-') > -1 ? birthday?.split('-') : [];

    if (password) {
      const isInvalidPassword = [
        '012',
        '123',
        '234',
        '345',
        '456',
        '567',
        '678',
        '789',
        '987',
        '876',
        '765',
        '654',
        '543',
        '432',
        '321',
        '210',
      ].some((num) => password.includes(num));
      if (isInvalidPassword) {
        this.actionFormGroup.controls.password.setErrors({
          weakPassword: true,
        });
        return true;
      }

      const weakPassword =
        (username &&
          username.length > 2 &&
          (password.includes(username) || username.includes(password))) ||
        (firstName &&
          firstName.length > 2 &&
          (password.includes(firstName) || firstName.includes(password))) ||
        (lastName &&
          lastName.length > 2 &&
          (password.includes(lastName) || lastName.includes(password))) ||
        (email &&
          email.length > 2 &&
          (password.includes(email) || email.includes(password))) ||
        (phone &&
          phone.length > 2 &&
          (password.includes(phone) || phone.includes(password))) ||
        (birthday &&
          birthday.length > 2 &&
          (password.includes(birthday) || birthday.includes(password)));
      if (weakPassword) {
        this.actionFormGroup.controls.password.setErrors({
          weakPassword: weakPassword,
        });
        return true;
      }

      if (birthdayArray?.length) {
        const weakPassword =
          password.includes(birthdayArray?.[0]) ||
          birthdayArray?.[0]?.includes(password) ||
          password.includes(birthdayArray?.[1] + birthdayArray?.[2]) ||
          (birthdayArray?.[1] + birthdayArray?.[2])?.includes(password) ||
          password.includes(birthdayArray?.[2] + birthdayArray?.[1]) ||
          (birthdayArray?.[2] + birthdayArray?.[1])?.includes(password);

        if (weakPassword) {
          this.actionFormGroup.controls.password.setErrors({
            weakPassword: weakPassword,
          });
          return true;
        }
      }
    }
    return false;
  }
}
