import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { Validator } from '@core/lib/validator';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Binding

  @ViewChild('actionNgModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onActionSuccess = new EventEmitter<any>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  closeResult: string;
  modalReference: NgbModalRef;

  title: string;
  active: string;
  code_active: string;
  name_active: string;
  data: any;

  // validate
  validate_code: string;
  listProvince: any[];

  //form
  actionFormGroup: FormGroup;

  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get provinceId() {
    return this.actionFormGroup.get('provinceId');
  }

  isCreateModal: boolean = true;
  isShowLoading: boolean = false;
  isShowProvinceCbb: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private adminService: AdministrativeUnitService,
    private modalService: NgbModal
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  //#endregion

  //#region Events

  handleSubmit() {
    if (this.isFormInvalid()) {
      return;
    }
    const form = this.actionFormGroup.value;
    if (this.isCreateModal) {
      this.handleCreate(form);
    } else {
      this.handleUpdate(form);
    }
  }

  handleCreate(form: any) {
    switch (this.active) {
      case 'province':
        const provinceData = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
        };
        this.createProvince(provinceData);
        break;

      case 'ward':
        const wardData = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
          province: {
            id: this.provinceId.value,
          },
        };
        this.createWard(wardData);
        break;
    }
  }

  handleUpdate(form: any) {
    switch (this.active) {
      case 'province':
        const provinceData = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
        };
        this.updateProvince(this.data.id, provinceData);
        break;

      case 'ward':
        const wardData = {
          code: Basic.trimAndRemoveDoubleSpace(form.code),
          name: Basic.trimAndRemoveDoubleSpace(form.name),
          province: {
            id: this.provinceId.value,
          },
        };
        this.updateWard(this.data.id, wardData);
        break;
    }
  }

  //#endregion

  //#region Remote

  async getListProvince() {
    await this.adminService
      .getProvince('name', 'asc', '')
      .toPromise()
      .then(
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

  createProvince(data) {
    this.adminService.createProvince(data).then(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('category-province-create-success')
          );
          this.onActionSuccess.emit('level1');
          this.close();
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

  createWard(data) {
    this.adminService.createWard(data).then(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('category-ward-create-success')
          );
          this.onActionSuccess.emit('level3');
          this.close();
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

  updateProvince(id, data) {
    this.adminService.updateProvince(data, id).then(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('category-province-update-success')
          );
          this.onActionSuccess.emit('level1');
          this.close();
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

  updateWard(id, data) {
    this.adminService.updateWard(data, id).then(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('category-ward-update-success')
          );
          this.onActionSuccess.emit('level3');
          this.close();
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

  //#endregion

  //#region Operators
  async open(data: any, provinceId: string, type: string, active: string) {
    this.data = data;
    this.active = active;
    this.isCreateModal = type == 'create';

    if (provinceId) {
      await this.getListProvince();
    }

    switch (active) {
      case 'province':
        this.actionFormGroup = new FormGroup({
          code: new FormControl('', [
            Validators.required,
            Validators.maxLength(2),
            Validator.NumberValidator,
          ]),
          name: new FormControl('', [
            Validators.required,
            Validators.maxLength(50),
            Validator.TextValidator,
          ]),
        });
        this.title = 'category-province';
        this.code_active = 'category-province-code';
        this.name_active = 'category-province-name';
        this.validate_code = 'validate-category-province_code_invalid';
        this.isShowProvinceCbb = false;
        break;
      case 'ward':
        this.actionFormGroup = new FormGroup({
          code: new FormControl('', [
            Validators.required,
            Validators.minLength(2),
            Validators.maxLength(5),
            Validator.NumberValidator,
          ]),
          name: new FormControl('', [
            Validators.required,
            Validators.maxLength(50),
            Validator.TextValidator,
          ]),
          provinceId: new FormControl(provinceId, [Validators.required]),
        });
        this.title = 'category-ward';
        this.code_active = 'category-ward-code';
        this.name_active = 'category-ward-name';
        this.validate_code = 'validate-category-ward_code_invalid';
        this.isShowProvinceCbb = true;
        break;
      default:
        break;
    }
    this.loadModal(provinceId);
  }

  loadModal(provinceId: string) {
    if (!this.isCreateModal) {
      this.loadData(provinceId);
    }
    this.openModal();
  }

  loadData(provinceId: string) {
    switch (this.active) {
      case 'province':
        this.actionFormGroup.setValue({
          code: this.data.code ? this.data.code : '',
          name: this.data.name ? this.data.name : '',
        });
        break;
      case 'ward':
        this.actionFormGroup.setValue({
          code: this.data.code ? this.data.code : '',
          name: this.data.name ? this.data.name : '',
          provinceId: provinceId ? provinceId : '',
        });
        break;
    }
  }

  disabledSubmitButton() {
    if (this.actionFormGroup.valid) return false;
    else return true;
  }

  isFormInvalid() {
    if (this.actionFormGroup.invalid) {
      this.toast.error('Vui lòng nhập đầy đủ thông tin!');
      return true;
    }
    return false;
  }

  openModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  //#endregion
}
