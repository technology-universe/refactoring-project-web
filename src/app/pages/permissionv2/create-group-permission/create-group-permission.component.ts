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
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { GroupPermissionModel } from '../shared/models/permission.model';
import { PermissionService } from '../shared/services/permission.service';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'create-group-permission',
  templateUrl: './create-group-permission.component.html',
  styleUrls: ['./create-group-permission.component.scss'],
})
export class CreateGroupPermissionComponent {
  //#region Binding

  @ViewChild('groupPermissionModal') modal: any;

  @Input() size: string;
  @Input() domainId: string;
  @Input() provinceName: string;

  @Output() onClick = new EventEmitter<object>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  closeResult: string;
  modalReference: NgbModalRef;

  isCreateModal: boolean = true;
  actionType: string;

  actionFormGroup: FormGroup;

  get name() {
    return this.actionFormGroup.get('name');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }

  groupPermissionId: string;
  groupPermissionData: GroupPermissionModel = this._permService.GP_sampleData;

  types = [
    {
      code: 0,
      name: 'Bình thường',
    },
    {
      code: 1,
      name: 'Admin',
    },
  ];
  listMenu = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _permService: PermissionService,
    private _toastrService: ToastrService,
    private _modalService: NgbModal,
    private _mainService: MainService
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [
        Validators.required,
        Validator.CodeValidator,
        Validators.minLength(2),
        Validators.maxLength(30),
      ]),
      type: new FormControl(undefined, [Validators.required]),
      defaultMenuId: new FormControl(undefined),
    });
  }

  //#endregion

  //#region Hooks

  //#endregion

  //#region Events

  handleSubmit() {
    const form = this.actionFormGroup.value;
    const value = {
      ...form,
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      domainId: this.domainId,
    };

    if (this.groupPermissionId) {
      value.id = this.groupPermissionId;
    }

    if (form.defaultMenuId) {
      value.defaultMenu = {
        id: form.defaultMenuId,
      };
    } else {
      delete value.defaultMenuId;
    }

    const returnData = {
      action: this.actionType,
      form: value,
    };

    this.onClick.emit(returnData);
  }

  //#endregion

  //#region Remote

  private _getListMenuByPermissionGroup(id: string) {
    if (!id) return;
    this._mainService.getListMenuV2ByGroupId(id).subscribe((rs) => {
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.listMenu = result.data.map((item) => ({
          label: item.name,
          value: item.id,
          icon: item.iConUrl,
          items: !item.children?.length
            ? [{ label: item.name, value: item.id }]
            : item.children.map((child) => ({
                label: child.name,
                value: child.id,
              })),
        }));
      }
    });
  }

  private _getDetailDataById(id: string) {
    this._permService.GP_detail(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.groupPermissionData = result.data as GroupPermissionModel;
          this.actionFormGroup.patchValue({
            name: this.groupPermissionData.name,
            code: this.groupPermissionData.code,
            type: this.groupPermissionData.type,
            defaultMenuId: this.groupPermissionData.defaultMenuId,
          });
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

  //#region Operators

  open(data) {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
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
    this.actionType = data.action;
    this.groupPermissionId = data.id;
    this.checkActionType();
    if (!this.isCreateModal) this.actionFormGroup.controls.type.disable();
    else this.actionFormGroup.controls.type.enable();
    this._getListMenuByPermissionGroup(this.groupPermissionId);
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

  checkActionType() {
    if (this.actionType == 'create') {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    } else if (this.actionType == 'update' && this.groupPermissionId) {
      this.isCreateModal = false;
      this._getDetailDataById(this.groupPermissionId);
    }
  }

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup
      .get(formControlName)
      .setValue(event.target.value.toUpperCase());
  }

  //#endregion
}
