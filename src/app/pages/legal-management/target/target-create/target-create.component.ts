import {
  Component,
  Output,
  OnInit,
  ViewChild,
  EventEmitter,
  Input,
} from '@angular/core';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LegalService } from '@app/core/services/legal/legal.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-target-create',
  templateUrl: './target-create.component.html',
  styleUrls: ['./target-create.component.scss'],
})
export class TargetCreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  @Output() onSubmit = new EventEmitter<object>();
  @Output() onOpenCreateCategoryModal = new EventEmitter<object>();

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

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _legalService: LegalService,
    private _authService: AuthService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleOpenCreateCategoryModal($event) {
    this.onOpenCreateCategoryModal.emit();
  }

  handleSubmit($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      this.onSubmit.emit({
        id: this.updateDataId,
        data: data,
      });
    } else {
      AutoFormProcess.showFieldErrors(requirementData, this._toastrService, this._translateService);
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

  private _getLegislationCriteriaElement(id) {
    this._legalService.getLegislationCriteriaElement(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.filterNotInputFields();
          this.openModal();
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

  open(objFields, id: string, actionType: string) {
    //reset data
    this.objFields = objFields;
    this.updateDataId = id;
    this.actionType = actionType;
    this.checkActionType(this.actionType);
  }

  checkActionType(actionType: string) {
    this.isCreateModal = actionType === 'create';
    if (this.isCreateModal) {
      this.objFields.forEach((field: any) => {
        if (field.code === 'Category') {
          field.preventEdit = 0;
        }
    });
      this.filterNotInputFields();
      this.openModal();
    } else {
      this.objFields.forEach((field: any) => {
        if (field.code === 'Category') {
          field.preventEdit = 1;
        }
    });
      this._getLegislationCriteriaElement(this.updateDataId);
    }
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

  refresh() {
    const returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.filterObjFields(),
      []
    );
    Object.keys(returnData).forEach((key) => {
      const value = this._returnData[key]?.value;
      returnData[key].value = value;
    });
    this._returnData = { ...returnData };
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

  //#endregion
}
