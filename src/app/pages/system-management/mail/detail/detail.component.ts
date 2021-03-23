import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

import { EmailDetail } from '../../shared/models/email.model'
import { MailService } from '../../shared/services/mail.service'
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  idEmail: string;
  emailInfo: EmailDetail;
  constructor(private router: Router, private mailSer: MailService, private activeRouter: ActivatedRoute) {
    this.activeRouter.queryParams.subscribe(data =>{
      this.idEmail = data.id;
    })
   }

  ngOnInit(): void {
    this.emailInfo = this.mailSer.getMailDetail(this.idEmail)
  }
  delete(): void {
    this.title = "Delete"
    this.subTitle = "Bạn chắc chắn xóa, sau khi xóa dữ liệu sẽ không khôi phục lại được!!"
    this.modalType = "delete"
    this.deleteModal.open(this.idEmail)
  }
  edit(): void {
    this.router.navigate(['system-management/mail/update'], {queryParams: {id: this.idEmail}});
  }
  submit(event) {
    console.log(event)
  }
  back(): void {
    this.router.navigate(['system-management/mail'], {queryParams: {}});
  }
}
