import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerGroupModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'create-group-modal',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Output() onSubmit = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('groupLayerModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  groupLayerId: string;
  groupLayerData: LayerGroupModel = new LayerGroupModel;

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, 
    private modalService: NgbModal, private layerListService: LayerListService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      code: new FormControl('', [Validators.required, Validator.CodeValidator, Validators.minLength(2), Validators.maxLength(30)]),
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

  clickLink(){
    let form = this.actionFormGroup.value;
    form.id = this.groupLayerId;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);
    let returnData = {
      action: this.actionType,
      form: form
    }
    this.onSubmit.emit(returnData);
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
    this.groupLayerId = data.id;
    this.groupLayerData = data.data;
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

    if (this.actionType == "update") {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        name: this.groupLayerData.layerName,
        code: this.groupLayerData.code
      })
    }
  }

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup.get(formControlName).setValue(event.target.value.toUpperCase()); 
  }

}
