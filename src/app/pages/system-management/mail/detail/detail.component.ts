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

  idEmail: number;
  emailInfo: EmailDetail;
  constructor(private router: Router, private mailSer: MailService, private activatedRoute: ActivatedRoute) {
    this.activatedRoute.params.subscribe(params => {
      this.idEmail = parseInt(params.id) 
    })
   }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.emailInfo = this.mailSer.getMailDetail(this.idEmail)
  }

  delete() {
    this.title = "mail-confirmdelete_title";
    this.subTitle = "mail-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.idEmail);
  }

  edit() {
    this.router.navigate(['system-management/mail/update', this.idEmail], {queryParams: {}});
  }

  submit(event) {
    console.log(event)
  }

  back() {
    this.router.navigate(['system-management/mail'], {queryParams: {}});
  }
}
