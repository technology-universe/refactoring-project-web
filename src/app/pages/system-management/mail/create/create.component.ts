import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router'
import { FormControl, FormGroup, Validators } from '@angular/forms'

import { Validator } from '@core/lib/validator'
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  createNewEmailAccount: boolean = true;
  actionFormGroup: FormGroup;
  activeUrl: string;
  idEmail: string;

  constructor(private router: Router, private activeRouter: ActivatedRoute) { 
    this.activeRouter.queryParams.subscribe(data =>{
      this.idEmail = data.id;
    })
    this.router.events.subscribe((val) => {
      if(val instanceof NavigationEnd){
        this.activeUrl = val.url;
        if (this.activeUrl.includes("/create")) this.createNewEmailAccount = true;
        else this.createNewEmailAccount = false;
      }
    })
  }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      systemEmail: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validator.EmailValidator]),
      method: new FormControl('', [Validators.required]),
      port: new FormControl('', [Validators.required])
    })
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
}
