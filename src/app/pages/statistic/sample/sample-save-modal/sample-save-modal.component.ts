import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@app/core/lib/validator';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'sample-save-modal',
  templateUrl: './sample-save-modal.component.html',
  styleUrls: ['./sample-save-modal.component.scss']
})
export class SampleSaveModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  fileCode: string;
  fileName: string;
  yearReport: number;

  @ViewChild('saveSampleModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  // actionFormGroup: FormGroup;
  isCreateModal: boolean = true;
  actionType: string;
  isDisabled: boolean = true;
  permissionObjId: string;
  selectionYear: number = null;
  years: any[] = [];
  constructor(public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.years = this.getyear();

  }
  getyear() {
    let startYear = 2018;
    var currentYear = new Date().getFullYear();
    var years = []
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) { return b - a });
    return years;
  }
  onChangeYear($event) {
    let year = $event.target.value;
    if(year=='null'){
      this.isDisabled = true;
      return
    }
    else{
      this.yearReport = year;
      this.isDisabled = false;
    }

  }


  clickLink(){
    // let form = this.actionFormGroup.value;
    let data = {
      fileCode: this.fileCode,
      fileName: this.fileName,
      yearReport: this.yearReport
    }
    this.onClick.emit(data);

    this.modalReference.close();
  }

  open(code,name) {
    // this.actionFormGroup.reset();
    this.fileCode = code;
    this.fileName = name;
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
    this.modalReference.close();
  }

}
