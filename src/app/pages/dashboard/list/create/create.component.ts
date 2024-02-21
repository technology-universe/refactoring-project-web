import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { DashboardModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingEditorFields;

  closeResult: string;
  modalReference: NgbModalRef;

  dataId: string;
  data: DashboardModel;
  listObjField: ObjectFieldModel[] = [];
  listPermissionGroup: GroupPermissionModel[] = [];
  _returnData: object = {};

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _dashboardService: DashboardService,
    private _toastrService: ToastrService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = ModalSize.XL;
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleClose() {
    this.modalReference.close();
  }

  handleSubmit() {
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
          this.close();
          this.onActionSuccess.emit();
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
          this.close();
          this.onActionSuccess.emit();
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

  open(listObjField: ObjectFieldModel[], dashboardId: string) {
    this.listObjField = undefined;
    this.dataId = undefined;
    this.data = undefined;

    if (!listObjField?.length) return;

    this.dataId = dashboardId;
    this.listObjField = listObjField.filter(
      (objField) =>
        !this._notShowingEditorFields?.includes(objField?.code?.toLowerCase())
    );

    this.openModal();
    if (this.dataId) this._getDashboardById();
    else this.filterNotInputFields();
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

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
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

  close() {
    this.modalReference.close();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.data,
      !this.dataId,
      this.listObjField as any,
      []
    );
  }

  //#endregion
}
