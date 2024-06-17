import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { ConfigModalComponent } from '@app/pages/letter-management/letter-management/config-modal/config-modal.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
  @ViewChild(ConfigModalComponent) _addLetterApplicants: ConfigModalComponent;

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
  fileType = 'PBLetterDocFile';
  attachedFiles: any[] = [];
  letterApplicants: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _letterService: LetterService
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

      const letterApplicantIds =
        this.letterApplicants?.map((letterApplicant) => ({
          id: letterApplicant.id,
        })) ?? [];
      data['letterApplicants'] = letterApplicantIds;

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

  handleOpenletterModal($event) {
    this._addLetterApplicants.open(this.letterApplicants);
  }

  handleSaveletterModal($event) {
    this._addLetterApplicants.close();
    this.letterApplicants = $event;
  }

  //#endregion

  //#region Data

  private _create(data) {
    this._letterService.createPBLetter(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.onActionSuccess.emit();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.close();
        this.attachedFiles = [];
        this.letterApplicants = [];
      }
    );
  }

  private _update(id: string, data) {
    this._letterService.updatePBLetter(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.onActionSuccess.emit();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.close();
        this.attachedFiles = [];
        this.letterApplicants = [];
      }
    );
  }

  private _getPBLetter(id) {
    this._letterService.getPBLetter(id).subscribe(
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

          this.letterApplicants = data?.letterApplicants ?? [];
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
    if (id) this._getPBLetter(id);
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
        this.letterApplicants = [];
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
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  //#endregion
}
