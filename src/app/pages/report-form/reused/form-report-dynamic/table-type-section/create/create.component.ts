import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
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

  @Output() onCreateSuccess = new EventEmitter<object>();
  @Output() onUpdateSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  closeResult: string;
  modalReference: NgbModalRef;

  data;
  dataId;
  listObjField: ObjectFieldModel[] = [];
  listPermissionGroup: GroupPermissionModel[] = [];
  _returnData: object = {};

  _notShowingEditorFields: string[] = [
    'code',
    'name',
    'businesscode',
    'reporttype',
    'periodcode',
  ];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _dashboardService: DashboardService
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
      const data = this.getFormData();
      if (!this.data) {
        this.onCreateSuccess.emit(data);
      } else {
        data['Id'] = this.dataId;
        this.onUpdateSuccess.emit(data);
      }
      this.close();
    } else {
      const fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    return data;
  }

  checkDataRequirement() {
    const result = AutoFormProcess.checkDataRequirement(this._returnData);
    return result;
  }

  open(listObjField: ObjectFieldModel[], dataId, data) {
    this.listObjField = undefined;
    this.data = undefined;
    this.dataId = undefined;

    if (!listObjField?.length) return;

    this.listObjField = listObjField.filter(
      (objField) =>
        !this._notShowingEditorFields?.includes(objField?.code?.toLowerCase())
    );
    this.data = data;
    this.dataId = dataId;

    this.openModal();
    this.filterNotInputFields();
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
    this._returnData = AutoFormProcessDynamic.FormatToShowing(
      this.data,
      !this.dataId,
      this.listObjField as any,
      this._notShowingEditorFields
    );
  }

  //#endregion
}
