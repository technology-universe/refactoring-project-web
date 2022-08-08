import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'modal-payment',
  templateUrl: './modal-payment.component.html',
  styleUrls: ['./modal-payment.component.scss']
})
export class ModalPaymentComponent implements OnInit {

  moverName: string;
  dateAssign: string;
  content: string = '';
  money: number = 0;
  title: string = "";
  isPaid: boolean = false;
  isSync: number = 1;
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string
  @ViewChild('ModalAssign') modal: any;
  @ViewChild(ConfirmModalComponent) syncModal;
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string;
  showBtnSync: boolean = false;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    public authService: AuthService,
  ) {
    if (!this.size) this.size = 'md';
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
  }

  isDisabled() {
    if (this.money !== 0 && this.content != '') {
      return false
    }
    return true
  }

  open(name, paid, content, money, payment) {
    this.title = name;
    this.content = content;
    this.money = money;
    this.isPaid = paid;
    if (payment && payment.syncMCDTPBDocStatus) {
      this.isSync = 2; // handed sync success
      if (payment.syncMCDTPBDocStatus.code = 'SUCCESS') {
        this.isSync = 2;
      } else if (payment.syncMCDTPBDocStatus.code = 'FAIL') {
        this.isSync = 3; // handed sync fail
      }
    } else {
      this.isSync = 1; // no hand sync
    }

    if (this.isPaid) {
      if (!payment.syncMCDTPBDocStatus || payment.syncMCDTPBDocStatus.code === 'FAIL') {
        this.showBtnSync = true;
      } else {
        this.showBtnSync = false;
      }
    } else {
      this.showBtnSync = false;
    }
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
      return `with: ${reason}`;
    }
  }

  close() {
    this.isPaid = false;
    this.isSync = 1;
    this.modalReference.close();
  }

  clickPay() {
    if (!this.money && this.money === 0) {
      this.toast.warning("Số tiền không được bỏ trống.");
      return;
    }
    if (!this.content && this.content === '') {
      this.toast.warning("Nội dung không được bỏ trống.");
      return;
    }
    let data = {
      money: this.money,
      content: this.content,
      isPaid: this.isPaid,
      isSync: false
    };
    this.onClick.emit(data);
  }

  clickSync() {
    if (!this.isPaid) {
      this.toast.warning("Chưa thực hiện thanh toán, không thể đồng bộ.");
      return;
    }
    let data = {
      money: this.money,
      content: this.content,
      isPaid: this.isPaid,
      isSync: true
    };
    this.onClick.emit(data);
  }

}
