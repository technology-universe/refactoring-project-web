import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-refuse-modal',
  templateUrl: './refuse-modal.component.html',
  styleUrls: ['./refuse-modal.component.scss']
})
export class RefuseModalComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;
  @ViewChild('updateModal') modal: any;
  @Input() centerPage: boolean;
  @Input() size: string;
  @Output() onClick = new EventEmitter<any>();
  refuseReason:string = '';
  isValid:boolean = false;
  refuseId:string;
  constructor( 
    private modalService: NgbModal,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
  }

  open(id:string) {
    this.refuseId = id;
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
  }
  
  submit(){
    if(Basic.trimAndRemoveDoubleSpace(this.refuseReason) == ''){
      let data = {
        id:this.refuseId,
        refuseReason: ''
      }
      this.onClick.emit(data);
    }
    else{
      let data = {
        id:this.refuseId,
        refuseReason: Basic.trimAndRemoveDoubleSpace(this.refuseReason)
      }
      this.onClick.emit(data);
    }
  }

  onValueChange(event: Event): void {
    const value = (event.target as any).value;
    this.refuseReason = value;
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

}
