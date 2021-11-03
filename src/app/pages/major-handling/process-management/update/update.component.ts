import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AdmstrProcedModel } from '../../shared/models/bp.model';

@Component({
  selector: 'update-process-modal',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss']
})
export class UpdateComponent implements OnInit {

  @Output() onSubmit = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('updateProcessName') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;

  processId: string;
  processData: AdmstrProcedModel = new AdmstrProcedModel;

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
    })
  }

  ngOnInit(): void {
  }

  get name() {
    return this.actionFormGroup.get('name');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    form.id = this.processId;
    this.onSubmit.emit(form);
  }

  open(data: AdmstrProcedModel) {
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
    this.processData = data;
    this.processId = data.id;

    this.actionFormGroup.setValue({
      name: this.processData.name
    })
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

}