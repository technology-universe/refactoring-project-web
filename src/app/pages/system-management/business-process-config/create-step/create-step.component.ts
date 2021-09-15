import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { StepModel } from '../shared/models/step.model';
import { StepService } from '../shared/services/step.service';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'bpc-create-step',
  templateUrl: './create-step.component.html',
  styleUrls: ['./create-step.component.scss']
})
export class CreateStepComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('actionStepModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  stepId: string;
  stepData: StepModel = this.stepService.sampleData;

  constructor(private stepService: StepService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [Validators.required, Validator.CodeValidator, Validators.minLength(1), Validators.maxLength(50)]),
      sequenceNumber: new FormControl('', [Validators.required, Validator.IntegerValidator]),
      handlingTime: new FormControl('', [Validators.required, Validator.IntegerValidator, Validators.max(8760)]),
      upcExpWarningTime: new FormControl('', [Validators.required, Validator.IntegerValidator, Validators.max(525600)]),
    })
  }

  ngOnInit(): void {
    
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get sequenceNumber() {
    return this.actionFormGroup.get('sequenceNumber');
  }
  get handlingTime() {
    return this.actionFormGroup.get('handlingTime');
  }
  get upcExpWarningTime() {
    return this.actionFormGroup.get('upcExpWarningTime');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    let returnData = {
      action: this.actionType,
      id: this.stepId,
      form: form
    }
    this.onClick.emit(returnData);
  }

  open(data) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.actionType = data.action;
    this.stepData = data.data;
    this.stepId = this.stepData?.id;
    this.checkActionType();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  checkActionType(){
    if (this.actionType == "create") {
      this.isCreateModal = true;
      this.actionFormGroup.reset();
    }
    else if (this.actionType == "update" && this.stepData) {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        name: this.stepData.name,
        code: this.stepData.code,
        sequenceNumber: this.stepData.sequenceNumber,
        handlingTime: this.stepData.handlingTime,
        upcExpWarningTime: this.stepData.upcExpWarningTime
      })
    }
  }

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup.get(formControlName).setValue(event.target.value.toUpperCase()); 
  }
}
