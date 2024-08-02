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
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReceivingCitizensService } from '@app/core/services/receiving-citizens/receiving-citizens.service';

@Component({
  selector: 'receiving-citizens-02xld-data-create-by-update-mode',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateByUpdateModeComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;
  @Input() docCode: string;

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
  showingData: any;
  groupObjFields: any[] = [];
  mainGroupObjFields: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _receivingCitizensService: ReceivingCitizensService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleSubmit($event) {
    const autoForm = this.getAutoForm(this.mainGroupObjFields);
    const requirementData = AutoFormProcess.checkDataRequirement(autoForm);
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(autoForm);
      data['doc'] = {
        code: this.docCode,
      };
      if (this.isCreateModal) {
        this._createReceivingCitizens02XLDData(data);
      } else {
        this._updateReceivingCitizens02XLDData(this.showingData?.id, data);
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

  handleFormChange($event, objField) {
    objField.autoForm = $event;
  }

  //#endregion

  //#region Data

  private _updateReceivingCitizens02XLDData(id: string, data) {
    return this._receivingCitizensService
      .updateReceivingCitizens02XLDData(id, data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data;
            this._toastrService.success(result.message);
            this.onActionSuccess.emit(data);
            this.close();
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

  private _createReceivingCitizens02XLDData(data) {
    return this._receivingCitizensService
      .createReceivingCitizens02XLDData(data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data;
            this._toastrService.success(result.message);
            this.onActionSuccess.emit(data);
            this.close();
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

  open(groupObjFields, data: any, actionType: string) {
    this.groupObjFields = groupObjFields;
    this.mainGroupObjFields = groupObjFields[0];
    this.actionType = actionType;
    this.showingData = data;
    this.checkActionType(this.actionType);

    for (const objField of this.mainGroupObjFields) {
      if (objField.code) {
        const result = this.filterNotInputFieldsByCustomObjFields([objField]);
        objField.autoForm = result;
        continue;
      }
      this.generateAutoForm(objField);
    }

    const noChildObjFields = this.mainGroupObjFields.filter(
      (group) => !group.children?.length
    );
    const result = this.filterNotInputFieldsByCustomObjFields(noChildObjFields);

    noChildObjFields.forEach((noChildObjField) => {
      noChildObjField.autoForm = {
        [noChildObjField.code]: result?.[noChildObjField.code],
      };
    });

    const interval = setInterval(() => {
      const input = document.querySelector<HTMLInputElement>(
        'div[role="document"] input'
      );
      if (input) {
        input?.focus();
        clearInterval(interval);
      }
    }, 10);
  }

  checkActionType(actionType: string) {
    this.isCreateModal = actionType === 'create';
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

  filterNotInputFieldsByCustomObjFields(objFields) {
    if (!objFields) return null;
    const result = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      objFields,
      []
    );
    return Object.keys(result)?.length > 0 ? result : null;
  }

  checkFirstInputKey(key: string) {
    const autoForm = this.getAutoForm(this.mainGroupObjFields);
    return AutoFormProcess.checkFirstInputKey(key, autoForm);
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

  isDisabled() {
    const autoForm = this.getAutoForm(this.mainGroupObjFields);
    const requirementData = AutoFormProcess.checkDataRequirement(autoForm);
    return !requirementData.isValid;
  }

  identify(index, item) {
    return item.name;
  }

  generateAutoForm(objField) {
    if (!objField) return;

    if (objField?.children?.length > 0) {
      for (const child of objField.children) {
        this.generateAutoForm(child);
      }
    }
    const result = this.filterNotInputFieldsByCustomObjFields(
      objField?.children
    );
    objField.autoForm = result;
  }

  getAutoForm(objFields) {
    const result = objFields.reduce((previous, current) => {
      if (current?.autoForm) previous = { ...previous, ...current.autoForm };
      if (current?.children?.length > 0)
        previous = { ...previous, ...this.getAutoForm(current.children) };
      return previous;
    }, {});
    return result;
  }

  filterIndex(array) {
    return array?.filter((item) => item) ?? [];
  }

  //#endregion
}
