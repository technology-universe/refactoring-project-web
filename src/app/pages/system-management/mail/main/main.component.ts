import { Component, OnInit, ViewChild,  } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router } from '@angular/router'

import { MailService } from '../../shared/services/mail.service'
import { Email } from '../../shared/models/email.model'

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  listMail: Email[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  constructor(private mailSer: MailService, private router: Router) { }

  ngOnInit(): void {
    this.listMail = this.mailSer.getListMail()
  }
  detail(id: string): void {
    this.router.navigate(['system-management/mail/detail'], {queryParams: {id: id}});
  }
  create(): void {
    this.router.navigate(['system-management/mail/create'], {queryParams: {}});
  }
  update(id: string): void {
    this.router.navigate(['system-management/mail/update'], {queryParams: {id: id}});
  }
  delete(id: string): void {
    this.title = "Delete"
    this.subTitle = "Bạn chắc chắn xóa, sau khi xóa dữ liệu sẽ không khôi phục lại được!!"
    this.modalType = "delete"
    this.deleteModal.open(id)
  }
  submit(event) {
    console.log(event)
  }
}
