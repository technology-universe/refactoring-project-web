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
import { BaseStepModel, ProcStepModel, ProcStepsLinkModel, AdmstrProcedSectorModel, AdmstrProcedModel } from '../../../shared/models/bp.model';

@Component({
  selector: 'create-link',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('actionStepLinkModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  editData: ProcStepsLinkModel = new ProcStepsLinkModel;
  allProcSteps: ProcStepModel[] = [];

  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;

  constructor(public authService: AuthService, public bpService: BPService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      source: new FormControl('', [Validators.required]), 
      target: new FormControl('', [Validators.required]), 
    });
  }

  ngOnInit(): void {
    
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get source() {
    return this.actionFormGroup.get('source');
  }
  get target() {
    return this.actionFormGroup.get('target');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    if (form.target === form.source) {
      this.toast.error(this.translate.instant("busi-proc-config-tabs_link_create-error"));
    } else {
      let name = Basic.trimAndRemoveDoubleSpace(form.name);
      let source = this.getDataById(form.source);
      let target = this.getDataById(form.target);
      let returnData = {
        action: this.actionType,
        data: {
          id: this.isCreateModal ? this.getUuid() : this.editData.id,
          name: name,
          source: source,
          target: target
        }
      }
      this.onClick.emit(returnData);
    }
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
    this.actionType = data.action;
    this.editData = data.data as ProcStepsLinkModel;
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    this.selectedAdmstrProced = data.admstrProced;
    this.getListProcStep(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id)
  }

  resetData() {
    this.allProcSteps = [];
    this.actionType = "create";
    this.editData = new ProcStepsLinkModel;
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
        target: "",
        source: ""
      });
    }
    if (this.actionType === "update" && this.editData) {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        name: this.editData.name,
        target: this.editData.target.id,
        source: this.editData.source.id,
      })
    }
  }

  getListProcStep(admstrProcedSectorid: string, admstrProcedId: string){
    try {
      this.bpService.listProcSteps(admstrProcedSectorid, admstrProcedId, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allProcSteps = result.data as ProcStepModel[];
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

  getDataById(id: string){
    let data = new ProcStepModel;
    for (let i of this.allProcSteps){
      if (i.id === id) {
        data = i;
        break
      }
    }
    return data;
  }

  getUuid(){
    return Basic.uuidGenerator();
  }

}
