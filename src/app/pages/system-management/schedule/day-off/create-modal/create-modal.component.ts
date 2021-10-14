import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { PermissionService } from '../../../shared/services/permission.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { GroupPermissionModel } from '../../../shared/models/permission.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DayOffScheduleModel, ActionDayOffModel, DayOffModalReturnModel } from '../../../shared/models/schedule.model';

@Component({
  selector: 'create-modal',
  templateUrl: './create-modal.component.html',
  styleUrls: ['./create-modal.component.scss']
})
export class CreateModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('groupPermissionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  dayOffData: DayOffScheduleModel = new DayOffScheduleModel;

  shiftM: boolean = true;
  shiftA: boolean = true;
  shiftE: boolean = true;

  constructor(public authService: AuthService, private permService: PermissionService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
    this.actionFormGroup = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.maxLength(255), Validator.TextValidator]),
      startDate: new FormControl('', [Validators.required]),
      endDate: new FormControl('', [Validators.required]),
    })
  }

  ngOnInit(): void {
    
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get startDate() {
    return this.actionFormGroup.get('startDate');
  }
  get endDate() {
    return this.actionFormGroup.get('endDate');
  }

  clickLink(){
    let form = this.actionFormGroup.value;
    form.name = Basic.trimAndRemoveDoubleSpace(form.name);

    let shifts = [];
    if (this.shiftM) shifts.push("M");
    if (this.shiftA) shifts.push("A");
    if (this.shiftE) shifts.push("E");

    let data = {
      ...form,
      shifts: shifts
    } as ActionDayOffModel;

    let returnData = {
      action: this.actionType,
      data: data,
      id: this.dayOffData.id
    } as DayOffModalReturnModel;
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
    this.dayOffData = data.data ? data.data : new DayOffScheduleModel;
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
      this.shiftM = true;
      this.shiftA = true;
      this.shiftE = true;
      this.actionFormGroup.reset();
    }
    
    if (this.actionType == "update" && this.dayOffData) {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        name: this.dayOffData.name,
        startDate: this.dayOffData.startDate,
        endDate: this.dayOffData.endDate
      });
      this.shiftM = false;
      this.shiftA = false;
      this.shiftE = false;
      for (let item of this.dayOffData.shifts){
        if (item === "M") this.shiftM = true;
        if (item === "A") this.shiftA = true;
        if (item === "E") this.shiftE = true;
      }
    }
  }

  forceUppercaseConditionally(formControlName, event) {
    this.actionFormGroup.get(formControlName).setValue(event.target.value.toUpperCase()); 
  }
}
