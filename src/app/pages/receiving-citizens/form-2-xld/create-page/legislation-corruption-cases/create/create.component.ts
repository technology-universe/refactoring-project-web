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
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReceivingCitizensService } from '@app/core/services/receiving-citizens/receiving-citizens.service';

@Component({
  selector: 'legislation-corruption-cases-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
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
  _returnData: object = {};
  objFields: any[] = [];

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
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data[this.isCreateModal ? 'isCreated' : 'isUpdated'] = true;
      data['id'] = this.showingData?.id;
      this.onActionSuccess.emit(data);
      if (this.isCreateModal) {
        if (!this.docCode) {
          this.close();
        } else {
          data['doc'] = {
            code: this.docCode,
          };
          this._createReceivingCitizens02XLDData(data);
        }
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

  handleFormChange($event) {
    this._returnData = $event;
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
            this._toastrService.success(result.message);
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
            data.id = result.data.id;
            this._toastrService.success(result.message);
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

  open(objFields, data: any, actionType: string) {
    this.objFields = objFields;
    this.actionType = actionType;
    this.showingData = data;
    this.checkActionType(this.actionType);
  }

  checkActionType(actionType: string) {
    this.isCreateModal = actionType === 'create';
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
    return !requirementData.isValid;
  }

  //#endregion
}
