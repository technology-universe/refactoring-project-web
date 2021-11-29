import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '@app/pages/major-handling/shared/services/bp.service';
import { BaseStepModel } from '@app/pages/major-handling/shared/models/bp.model';
import { UserBPPermissionModel } from '@shared/models/user-permission.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'action-bp-permission',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('actionStepModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  editData: UserBPPermissionModel = new UserBPPermissionModel;
  allBaseSteps: BaseStepModel[] = []

  constructor(public authService: AuthService, public bpService: BPService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      baseStep: new FormControl('', [Validators.required]), 
    });
  }

  ngOnInit(): void {
    
  }

  get baseStep() {
    return this.actionFormGroup.get('baseStep');
  }
  clickLink(){
    let form = this.actionFormGroup.value;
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
    this.editData = data.data as UserBPPermissionModel;
  }

  resetData() {
    this.allBaseSteps = [];
    this.actionType = "create";
    this.editData = new UserBPPermissionModel;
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
        baseStep: this.editData.baseStep.id,
      })
    }
  }

  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allBaseSteps = result.data as BaseStepModel[];
          this.allBaseSteps = this.allBaseSteps.filter(item => item['code'] != 'DOC_RECEIVE'); //remove 1st basestep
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
