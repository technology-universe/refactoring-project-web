import { Component, OnInit } from '@angular/core';
import { GoogleKeyService } from '../shared/google-key.service';
import {DomainManagementModel} from '../shared/google-key.model';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import { ApiReturnModel } from '../../../shared/models/global.model';
import { AuthService } from '../../../core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '../../../core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  domainDetail: DomainManagementModel;
  id: string;
  //check url
  activeUrl: string = "";
  isCreatePage: boolean;
  //form
  actionFormGroup: FormGroup;

  constructor(private gkService: GoogleKeyService, public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) { 
    this.authService.checkToken();
    this.activatedRoute.queryParams.subscribe(data => {
      this.id = data.ids;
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
    this.actionFormGroup = new FormGroup({
      area_name: new FormControl('', [Validators.required]),
      key_auth: new FormControl('', [Validators.required]),
      limit_req: new FormControl('', [Validators.required]),
      limit_domain: new FormControl('', [Validators.required])
    });
    this.checkUrl();
    if (!this.isCreatePage && this.id){
      this.loadData();
    }
  }

  get area_name() {
    return this.actionFormGroup.get('area_name');
  }
  get key_auth() {
    return this.actionFormGroup.get('key_auth');
  }
  get limit_req() {
    return this.actionFormGroup.get('limit_req');
  }
  get limit_domain() {
    return this.actionFormGroup.get('limit_domain');
  }

  checkUrl(){
    this.activeUrl = this.routerService.url;
    if (this.activeUrl.includes("/create")) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  loadData(){
    this.domainDetail = this.gkService.getDomainDetail(this.id);
    this.actionFormGroup.setValue({
      "area_name":this.domainDetail.area_name,
      "key_auth":this.domainDetail.key_auth,
      "limit_req":this.domainDetail.limit_req,
      "limit_domain":this.domainDetail.limit_domain
    });
  }

  submit(){
    const form = this.actionFormGroup.value;
    console.log(form);
    if (this.isCreatePage){
      //create
      console.log("create")
    } else {
      //update
      console.log("update")
    }
  }

  cancel(){
    this.routerService.navigate(['domain-management'], {queryParams: {}});
  }

}
