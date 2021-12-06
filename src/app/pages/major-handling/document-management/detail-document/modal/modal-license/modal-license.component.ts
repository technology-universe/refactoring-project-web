import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'modal-license',
  templateUrl: './modal-license.component.html',
  styleUrls: ['./modal-license.component.scss']
})
export class ModalLicenseComponent implements OnInit {

  @ViewChild('modalLicense') modalLicense: any;



  @Input() size: string;
  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;

  constructor(
    // public toast: ToastrService,
    // public translate: TranslateService,
    private modalService: NgbModal,
    // private documentService: DocumentService,
    // private authService: AuthService
    ) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {

  }




  clickLink() {
    this.modalReference.close();
  }

  open() {


    this.modalReference = this.modalService.open(this.modalLicense, {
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
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }
download(){

}
upload(){
  
}


}
