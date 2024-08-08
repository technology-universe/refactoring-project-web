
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
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ConfigModalComponent } from '../config-modal/config-modal.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
  @ViewChild(ConfigModalComponent) _addApplicantDenounceMembers: ConfigModalComponent;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string = 'create';
  isCreateModal: boolean = true;
  updateDataId: string = '';
  showingData: any;
  _returnData: object = {};
  objFields: any[] = [];
  fileType = 'DenounceLetterFile';
  attachedFiles: any[] = [];
  applicantDenounceMembers: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _denounceService: DenounceService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      const files =
        this.attachedFiles?.map((attachedFiles) => ({
          FileName: attachedFiles.fileName,
          Name: attachedFiles.name,
          FileSize: attachedFiles.fileSize.toString(),
          FileType: this.fileType,
          FileURL: attachedFiles.downloadFileURI,
        })) ?? [];
      data['files'] = files;

      const applicantDenounceMemberIds =
        this.applicantDenounceMembers?.map((applicantDenounceMember) => ({
          id: applicantDenounceMember.id,
        })) ?? [];
      data['applicantDenounceMembers'] = applicantDenounceMemberIds;

      if (this.isCreateModal) {
        this._create(data);
      } else {
        this._update(this.updateDataId, data);
      }
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleClose($event) {
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleOpenAttachedFilesModal($event) {
    const modalTitle = 'Đính kèm file';
    const title = '';
    const subTitle = '';
    this._attachFileModal.open(modalTitle, title, subTitle);
  }

  handleSubmitAttachedFiles($event) {
    this.attachedFiles = [...$event];
  }

  handleOpenApplicantDenounceModal($event) {
    this._addApplicantDenounceMembers.open(this.applicantDenounceMembers);
  }

  handleSaveApplicantDenounceModal($event) {
    this._addApplicantDenounceMembers.close();
    this.applicantDenounceMembers = $event;
  }

  //#endregion

  //#region Data

  private _create(data) {
    this._denounceService.createDenounceLetter(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.onActionSuccess.emit();
          this.closeForm();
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
    this._denounceService.updateDenounceLetter(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.onActionSuccess.emit();
          this.closeForm();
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

  private _getDenounceLetter(id) {
    this._denounceService.getDenounceLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data;

          this.attachedFiles =
            data?.files?.map((attachedFile) => ({
              downloadFileURI: attachedFile.fileURL,
              fileName: attachedFile.fileName,
              name: attachedFile.name,
              type: attachedFile.fileType,
              fileSize: attachedFile.fileSize,
            })) ?? [];

          this.applicantDenounceMembers = data?.applicantDenounceMembers ?? [];
          this.checkActionType(this.actionType);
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

  open(objFields, id: any, actionType: string) {
    //reset data
    this.objFields = objFields;
    this.actionType = actionType;
    if (id) this._getDenounceLetter(id);
    else this.checkActionType(this.actionType);
  }

  checkActionType(actionType: string) {
    if (actionType == 'create') {
      this.isCreateModal = true;
      this.showingData = null;
    }

    if (actionType == 'update') {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.filterNotInputFields();
    this.openModal();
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
        this.attachedFiles = [];
        this.applicantDenounceMembers = [];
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
      this.showingData,
      this.isCreateModal,
      this.filterObjFields(),
      []
    );
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  filterObjFields() {
    return Basic.filterObjFields(
      this.objFields,
      this.isCreateModal
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    return !requirementData.isValid || !this.applicantDenounceMembers?.length;
  }

  closeForm() {
    this.close();
    this.attachedFiles = [];
    this.applicantDenounceMembers = [];
  }

  //#endregion
}
