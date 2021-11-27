import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { MailModel, MailSystemProtocolModel, CreateMailModel, UpdateMailModel } from '../../shared/models/mail.model';
import { MailService } from '../../shared/services/mail.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { AES } from '@core/lib/crypto';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isCreatePage: boolean = true;
  actionFormGroup: FormGroup;
  activeUrl: string;
  mailId: string;
  mailDetail: MailModel = this.mailService.sampleMail;
  isShowPassword: boolean = false;
  listProtocols: MailSystemProtocolModel[] = [];
  
  constructor(public authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, private mailService: MailService, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
    this.activatedRoute.params.subscribe(params => {
      this.mailId = params.id;
    })
    this.routerService.events.subscribe((val) => {
      if(val instanceof NavigationEnd){
        this.activeUrl = val.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
      }
    })
  }

  ngOnInit(): void {
    this.listProtocols = this.mailService.systemMailProtocol;
    this.actionFormGroup = new FormGroup({
      address: new FormControl('', [Validators.required, Validator.EmailValidator]),
      password: new FormControl('', [Validators.required]),
      host: new FormControl('', [Validators.required, Validator.HostnameValidator]),
      port: new FormControl('', [Validators.required, Validator.MailPortValidator]),
      protocol: new FormControl('', [Validators.required])
    })
    this.checkUrl()
    if (!this.isCreatePage && this.mailId) this.loadData();
  }

  get address() {
    return this.actionFormGroup.get('address');
  }
  get password() {
    return this.actionFormGroup.get('password');
  }
  get host() {
    return this.actionFormGroup.get('host');
  }
  get port() {
    return this.actionFormGroup.get('port');
  }
  get protocol() {
    return this.actionFormGroup.get('protocol');
  }

  back() {
    this.basicService.backToPreviousPage('system-management/mail');
  }

  submit() {
    const form = this.actionFormGroup.value;
    if (this.isCreatePage){
      let data = {
        address: form.address,
        password: AES.encode(form.password),
        host: form.protocol + "." + form.host,
        port: form.port
      } as CreateMailModel;
      try {
        this.mailService.createMail(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("mail-create_success"));
            this.back();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    } else {
      let data = {
        address: form.address,
        host: form.protocol + "." + form.host,
        port: form.port
      } as UpdateMailModel;
      try {
        this.mailService.updateMail(this.mailId, data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("mail-update_success"));
            this.back();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }

  checkUrl() {
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  loadData() {
    try {
      this.mailService.getMailDetail(this.mailId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.mailDetail = result.data;
          this.actionFormGroup.setValue({
            address: this.mailDetail.address,
            host: this.mailService.renameHost(this.mailDetail.host),
            port: this.mailDetail.port,
            protocol: this.mailService.renameProtocol(this.mailDetail.host),
            password: "not-permission"
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  togglePassword(){
    this.isShowPassword = !this.isShowPassword;
  }
}
