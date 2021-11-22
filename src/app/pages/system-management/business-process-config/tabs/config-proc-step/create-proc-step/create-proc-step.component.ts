import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../../../shared/services/bp.service';
import { BaseStepModel, ProcStepModel } from '../../../shared/models/bp.model';

@Component({
  selector: 'create-proc-step',
  templateUrl: './create-proc-step.component.html',
  styleUrls: ['./create-proc-step.component.scss']
})
export class CreateProcStepComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('actionStepModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  editData: ProcStepModel = new ProcStepModel;
  allBaseSteps: BaseStepModel[] = []

  constructor(public authService: AuthService, public bpService: BPService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      baseStep: new FormControl('', [Validators.required]), 
      handlingTime: new FormControl('', [Validator.NumberValidator, Validators.max(8760)]), 
      upcExpWarningTime: new FormControl('', [Validator.NumberValidator, Validators.max(525600)]), 
    });
  }

  ngOnInit(): void {
    
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get baseStep() {
    return this.actionFormGroup.get('baseStep');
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
      id: this.isCreateModal ? "" : this.editData.id,
      data: form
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
    this.resetData();
    this.getListBaseStep();
    this.actionType = data.action;
    this.editData = data.data as ProcStepModel;
  }

  resetData() {
    this.allBaseSteps = [];
    this.actionType = "create";
    this.editData = new ProcStepModel;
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
    if (this.actionType === "create") {
      this.isCreateModal = true;
      this.actionFormGroup.reset({
        baseStep: ""
      });
    }
    if (this.actionType === "update" && this.editData) {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        name: this.editData.name,
        baseStep: this.editData.baseStep.id,
        handlingTime: this.editData.handlingTime ? this.editData.handlingTime : "",
        upcExpWarningTime: this.editData.upcExpWarningTime ? this.editData.upcExpWarningTime : ""
      })
    }
  }

  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allBaseSteps = result.data as BaseStepModel[];
          this.checkActionType();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
