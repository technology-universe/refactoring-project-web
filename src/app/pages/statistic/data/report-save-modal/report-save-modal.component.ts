import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'report-save-modal',
  templateUrl: './report-save-modal.component.html',
  styleUrls: ['./report-save-modal.component.scss']
})
export class ReportSaveModalComponent implements OnInit {
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('saveStatsModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;

  nameReport: string;
  permissionObjId: string;

  valid: boolean = false;


  constructor(public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';

    this.actionFormGroup = new FormGroup({
      name: new FormControl(this.nameReport, [Validators.required, Validators.maxLength(250), Validator.TextValidator, this.validSpace]),
    })
  }

  ngOnInit(): void {
  }
  ngDoCheck() {
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  validSpace(control: FormControl) {
    let name :string = control.value;
    if(name!= null && name.trim()==''){
      return {
        'invalidText': { value: 'Invalid text' }
      }
    }
    return null;
  }
  clickLink(){
    let form = this.actionFormGroup.value;
    this.onClick.emit(form.name);
    // this.actionFormGroup.reset();
    // this.modalReference.close();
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
    this.actionFormGroup.reset();
    this.modalReference.close();
  }

}