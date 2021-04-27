import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { EmailDetail } from '../../shared/models/mail.model';
import { MailService } from '../../shared/services/mail.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  createNewEmailAccount: boolean = true;
  actionFormGroup: FormGroup;
  activeUrl: string;
  idEmail: number;
  private emailInfo: EmailDetail;
  emailData: object;
  constructor(private router: Router, private activatedRoute: ActivatedRoute, private mailSer: MailService) { 
    this.activatedRoute.params.subscribe(params => {
      this.idEmail = parseInt(params.id);
    })
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      systemEmail: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validator.EmailValidator]),
      method: new FormControl('', [Validators.required]),
      port: new FormControl('', [Validators.required])
    })
    this.checkUrl()
    if (!this.createNewEmailAccount && this.idEmail) this.loadData();
  }

  get email() {
    return this.actionFormGroup.get('email');
  }
  get port() {
    return this.actionFormGroup.get('port');
  }
  get systemEmail() {
    return this.actionFormGroup.get('systemEmail');
  }
  get method() {
    return this.actionFormGroup.get('method');
  }

  back(): void {
    this.router.navigate(['system-management/mail'], {queryParams: {}});
  }
  submit(): void {
    console.log("submit!!");
  }
  checkUrl(){
    this.activeUrl = this.router.url;
    if (this.activeUrl.includes("/create")) this.createNewEmailAccount = true;
    else this.createNewEmailAccount = false;
  }
  loadData() {
    //this.emailInfo = this.mailSer.getMailDetail(this.idEmail);
    this.actionFormGroup.setValue({
      "systemEmail": this.emailInfo.systemEmail,
      "email": this.emailInfo.email,
      "method": this.emailInfo.method,
      "port": this.emailInfo.port
    })
  }
}
