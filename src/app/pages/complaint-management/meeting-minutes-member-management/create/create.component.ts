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
import { MainService } from '@app/core/services/main/main.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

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

  complainUserObjClassCode = 'ComplainUser';
  complainUserTitle = '';
  complainUserObjFields: any[] = [];
  actionType: string = 'create';
  isCreateModal: boolean = true;
  updateDataId: string = '';
  showingData: any;
  _returnData: object = {};
  _returnSubData: object = {};
  objFields: any[] = [];
  complainMeetingMinutesDiscussId: string;
  complainLetterCode: string;
  memberTypes: any[] = [];
  memberType: any;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _complaintService: ComplaintService,
    private _mainService: MainService,
    private _layerListService: LayerListService
  ) {
    this.complainUserTitle = _translateService.instant(
      'complaint_management-dialogue_participant_management-create_label-title'
    );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    this._getMemberTypes('ComplainMMDiscussMapUserType');
  }

  //#endregion

  //#region Event

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const mainData = AutoFormProcess.ProcessingDataToObject(this._returnData);
      const subData =
        this.memberType?.code === 'COMPLAINANT' ||
        this.memberType?.code === 'MINUTE_TAKER'
          ? { id: this._returnSubData?.['ComplainUser']?.object?.id }
          : AutoFormProcess.ProcessingDataToObject(this._returnSubData);
      const data = {
        ComplainMeetingMinutesDiscuss: {
          id: this.complainMeetingMinutesDiscussId,
        },
        Type: { code: this.memberType?.code },
        [this.complainUserObjClassCode]: subData,
        ...mainData,
      };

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

  handleSubFormChange($event) {
    this._returnSubData = $event;
  }

  handleChangeMemberType($event) {
    const memberTypeCode = this.memberType?.code;

    if (memberTypeCode === 'COMPLAINANT') {
      const objFields = [
        {
          code: this.complainUserObjClassCode,
          name: this.complainUserTitle,
          apiURL:
            '{MainApiURL}/ComplainUser?letterCode=' + this.complainLetterCode,
          componentUI: 'Combobox(SingleChoice)',
          required: 1,
          extra: JSON.stringify({
            valueField: 'id',
            displayFields: 'full_name',
          }),
        },
      ];
      this._returnSubData = this.filterNotInputFields(null, objFields);
      return;
    }

    if (memberTypeCode === 'MINUTE_TAKER') {
      const objFields = [
        {
          code: this.complainUserObjClassCode,
          name: this.complainUserTitle,
          apiURL: '{SystemApiURL}/User',
          componentUI: 'Combobox(SingleChoice)',
          required: 1,
          extra: JSON.stringify({
            valueField: 'id',
            displayFields: 'firstName',
          }),
        },
      ];
      this._returnSubData = this.filterNotInputFields(null, objFields);
      return;
    }

    if (!this.complainUserObjFields?.length) this._getComplainUserObjField();
    else
      this._returnSubData = this.filterNotInputFields(
        null,
        this.complainUserObjFields
      );
    return;
  }

  //#endregion

  //#region Data

  private _create(data) {
    this._complaintService.createComplainMMDiscussMapUser(data).subscribe(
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
      }
    );
  }

  private _update(id: string, data) {
    this._complaintService.updateComplainMMDiscussMapUser(id, data).subscribe(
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
      }
    );
  }

  private _getComplainMeetingMinutesDiscuss(id) {
    this._complaintService.getComplainMeetingMinutesDiscuss(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data;
          this.showingData.complainLetter = {
            code: this.showingData?.complainLetterCode,
          };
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

  private _getMemberTypes(objClassCode) {
    this._mainService
      .getSortedListObjTypesByObjClass(objClassCode, 'name', 'asc')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.memberTypes = result.data;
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

  private _getComplainUserObjField() {
    this._layerListService
      .getLayerFields(this.complainUserObjClassCode, '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.complainUserObjFields = result.data?.filter(
              (item) => item.code !== 'Type'
            );
            this._returnSubData = this.filterNotInputFields(
              null,
              this.complainUserObjFields
            );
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

  open(objFields, id: any, data: any, actionType: string) {
    //reset data
    this.objFields = objFields;
    this.actionType = actionType;
    this.complainMeetingMinutesDiscussId = data.id;
    this.complainLetterCode = data.complainLetterCode;
    if (id) this._getComplainMeetingMinutesDiscuss(id);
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
    this._returnData = this.filterNotInputFields(
      this.showingData,
      this.filterObjFields()
    );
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
        this._returnData = undefined;
        this._returnSubData = undefined;
        this.memberType = undefined;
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

  filterNotInputFields(data, objFields) {
    const result = AutoFormProcess.FormatToShowing(
      data,
      this.isCreateModal,
      objFields,
      []
    );

    return result;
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
    const requirementSubData = AutoFormProcess.checkDataRequirement(
      this._returnSubData
    );
    const result =
      this.memberType && requirementData.isValid && requirementSubData.isValid;
    return !result;
  }

  //#endregion
}
