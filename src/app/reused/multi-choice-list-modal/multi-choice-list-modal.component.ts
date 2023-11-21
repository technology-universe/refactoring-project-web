import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-multi-choice-list-modal',
  templateUrl: './multi-choice-list-modal.component.html',
  styleUrls: ['./multi-choice-list-modal.component.scss']
})
export class MultiChoiceListModalComponent implements OnInit {

  @ViewChild('confirmModal') modal: any;

  @Output() onClick = new EventEmitter<object>();

  @Input() title: string;
  @Input() content: string;
  @Input() centerPage: boolean;
  @Input() size: string;

  closeResult: string;
  modalReference: NgbModalRef;
  
  listItem: any;
  listField: string[] = [];

  page: number = 1;
  pageSize: number = 10;

  constructor(private modalService: NgbModal) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  open(listItem, listField) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.listItem = listItem;
    this.listField = listField;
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

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }
}
