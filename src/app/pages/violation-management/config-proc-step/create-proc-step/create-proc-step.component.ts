import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Basic } from '@app/core/lib/basic';
import { Validator } from '@app/core/lib/validator';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BaseStepModel, ProcStepModel } from '@app/pages/violation-management/shared/models/violation.model';
import { ViolationService } from '@app/pages/violation-management/shared/services/violation.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create-proc-step',
  templateUrl: './create-proc-step.component.html',
  styleUrls: ['./create-proc-step.component.scss']
})
export class CreateProcStepComponent implements OnInit {

//#region Input, Output

@ViewChild('actionStepModal') modal: any;

@Output() onClick = new EventEmitter<object>();

@Input() size: string;

//#endregion

//#region Constant

//#endregion

//#region Variable

closeResult: string;
modalReference: NgbModalRef;

actionFormGroup: FormGroup;
isCreateModal: boolean = true;
actionType: string;
editData: ProcStepModel = new ProcStepModel();
allBaseSteps: BaseStepModel[] = [];

get name() {
  return this.actionFormGroup.get('name');
}
get admstrViolationPBBaseStep() {
  return this.actionFormGroup.get('admstrViolationPBBaseStep');
}
get handlingTime() {
  return this.actionFormGroup.get('handlingTime');
}
get upcExpWarningTime() {
  return this.actionFormGroup.get('upcExpWarningTime');
}

//#endregion

//#region Constructor

constructor(
  private _authService: AuthService,
  private _toastrService: ToastrService,
  private _modalService: NgbModal,
  private _violationService: ViolationService
) {
  if (!this.size) this.size = 'md'; //size: sm, md, lg
  if (!this.actionType) this.actionType = 'create';
  this.actionFormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validator.TextValidator]),
    admstrViolationPBBaseStep: new FormControl({ value: '', disabled: true }, [
      Validators.required,
    ]),
    handlingTime: new FormControl('', [
      Validator.NumberValidator,
      Validators.max(8760),
    ]),
    upcExpWarningTime: new FormControl('', [
      Validator.NumberValidator,
      Validators.max(525600),
    ]),
  });
}

//#endregion

//#region Lifecycle Hook

ngOnInit(): void {}

//#endregion

//#region Event

handleSubmit($event) {
  let form = this.actionFormGroup.value;
  form.name = Basic.trimAndRemoveDoubleSpace(form.name);
  let returnData = {
    action: this.actionType,
    id: this.isCreateModal ? '' : this.editData.id,
    data: form,
  };
  this.onClick.emit(returnData);
}

//#endregion

//#region Data

private _getListAdmstrViolationPBBaseStep() {
  this._violationService
    .getListAdmstrViolationPBBaseStep('name', 'asc', '')
    .subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allBaseSteps = result.data as BaseStepModel[];
          this.checkActionType();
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
  this.resetData();
  this._getListAdmstrViolationPBBaseStep();
  this.actionType = data.action;
  this.editData = data.data as ProcStepModel;
}

resetData() {
  this.allBaseSteps = [];
  this.actionType = 'create';
  this.editData = new ProcStepModel();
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
  if (this.actionType === 'create') {
    this.isCreateModal = true;
    this.actionFormGroup.reset({
      admstrViolationPBBaseStep: '',
    });
  }
  if (this.actionType === 'update' && this.editData) {
    this.isCreateModal = false;
    this.actionFormGroup.setValue({
      name: this.editData.name,
      admstrViolationPBBaseStep: this.editData.admstrViolationPBBaseStep?.id,
      handlingTime: this.editData.handlingTime
        ? this.editData.handlingTime
        : '',
      upcExpWarningTime: this.editData.upcExpWarningTime
        ? this.editData.upcExpWarningTime
        : '',
    });
  }
}

//#endregion
}

