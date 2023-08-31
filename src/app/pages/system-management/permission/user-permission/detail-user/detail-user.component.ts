import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { UsersModel } from '../../../shared/models/user.model';
import { Basic } from '@app/core/lib/basic';
import { Constant } from '@app/core/constant/AnyConstant';
@Component({
  selector: 'app-detail-user',
  templateUrl: './detail-user.component.html',
  styleUrls: ['./detail-user.component.scss']
})
export class DetailUserComponent implements OnInit {
  @Input() size: string;

  @ViewChild('userDetalModal') modal: any;

  closeResult: string;
  modalReference: NgbModalRef;

  defaultRoles = Constant.DEFAULT_ROLES;
  userDetail: UsersModel;
  
  constructor(private modalService: NgbModal) { }

  ngOnInit(): void {
    if (!this.size) this.size = 'lg';
  }

  open(user: UsersModel) {
    this.userDetail = user
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size,
      windowClass: 'myCustomModalClass' 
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

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }
  
  close(){
    this.modalReference.close();
  }
}
