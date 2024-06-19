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
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;

  @Input() complainLetterCode: string;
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
  fileType = 'ComplainLetterFile';
  attachedFiles: any[] = [];
  selectedVerificationTeam: any;
  selectedVerificationMember: any;
  verificationTeams: any[] = [];
  verificationMembers: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _complaintService: ComplaintService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (this.complainLetterCode)
      this._getListVerificationTeam(this.complainLetterCode);
  }

  //#endregion

  //#region Event

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      data['complainLetter'] = {
        code: this.complainLetterCode,
      };

      data['verificationTeam'] = {
        id: this.selectedVerificationTeam?.id,
      };

      data['verificationMembers'] = {
        id: this.selectedVerificationMember?.id,
      };

      const files =
        this.attachedFiles?.map((attachedFiles) => ({
          FileName: attachedFiles.fileName,
          Name: attachedFiles.name,
          FileSize: attachedFiles.fileSize.toString(),
          FileType: this.fileType,
          FileURL: attachedFiles.downloadFileURI,
        })) ?? [];
      data['files'] = files;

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

  handleSelectVerificationTeam($event) {
    this.selectedVerificationTeam = $event.data;
    const verificationTeamCode = this.selectedVerificationTeam?.code;
    if (!verificationTeamCode) return;
    this._getListVerificationMember(verificationTeamCode);
  }

  handleSelectVerificationMember($event) {
    this.selectedVerificationMember = $event.data;
  }

  //#endregion

  //#region Data

  private _create(data) {
    this._complaintService.createComplainMeetingMinutes(data).subscribe(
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
        this.reset();
        this.close();
      }
    );
  }

  private _update(id: string, data) {
    this._complaintService.updateComplainMeetingMinutes(id, data).subscribe(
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
        this.reset();
        this.close();
      }
    );
  }

  private _getComplainMeetingMinutes(id) {
    this._complaintService.getComplainMeetingMinutes(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          const verificationMemberId =
            this.showingData?.verificationMembers?.id;
          if (verificationMemberId) {
            this._getVerificationMember(verificationMemberId);
          }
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

  private _getVerificationMember(id) {
    this._complaintService.getVerificationMember(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedVerificationMember = result.data;
          this.showingData.verificationMembers = {
            ...this.selectedVerificationMember,
            name:
              (this.selectedVerificationMember?.user?.lastName ?? '') +
              ' ' +
              (this.selectedVerificationMember?.user?.firstName ?? ''),
          };

          const verificationTeamCode =
            this.selectedVerificationMember?.verificationTeamCode;

          this.selectedVerificationTeam = this.verificationTeams?.find(
            (verificationTeam) => verificationTeam.code === verificationTeamCode
          );
          if (verificationTeamCode)
            this._getListVerificationMember(verificationTeamCode);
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

  private _getListVerificationTeam(complainLetterCode) {
    this._complaintService
      .getListVerificationTeam('name', 'asc', '', {
        complainLetterCode: complainLetterCode,
      })
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.verificationTeams = result.data;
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

  private _getListVerificationMember(verificationTeamCode) {
    this._complaintService
      .getListVerificationMember('name', 'asc', '', {
        verificationTeamCode: verificationTeamCode,
      })
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.verificationMembers = result.data.map((item) => ({
              ...item,
              name:
                (item?.user?.lastName ?? '') +
                ' ' +
                (item?.user?.firstName ?? ''),
            }));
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

  open(objFields, id: any, actionType: string, complainLetterCode: string) {
    //reset data
    this.objFields = objFields;
    this.actionType = actionType;
    this.complainLetterCode = complainLetterCode;
    if (id) this._getComplainMeetingMinutes(id);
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
    if (this._returnData && this._returnData['ComplainLetter']) {
      this._returnData['ComplainLetter'].value = this.complainLetterCode;
    }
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
        this.reset();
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

  getVerificationTeamName() {
    const placeholder =
      'complaint_management-verification_team_management-placeholder-select_team_list_title';
    if (!this.selectedVerificationTeam) return placeholder;
    return this.selectedVerificationTeam?.name ?? '';
  }

  getVerificationMemberName() {
    const placeholder =
      'complaint_management-verification_team_management-placeholder-select_member_list_title';
    if (!this.selectedVerificationMember) return placeholder;
    const fullName =
      (this.selectedVerificationMember?.user?.lastName ?? '') +
      ' ' +
      (this.selectedVerificationMember?.user?.firstName ?? '');
    return this.selectedVerificationMember?.name ?? fullName ?? '';
  }

  reset() {
    this.attachedFiles = [];
    this.selectedVerificationTeam = undefined;
    this.selectedVerificationMember = undefined;
  }

  //#endregion
}
