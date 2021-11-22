import { Component, OnInit } from '@angular/core';
import { CheckboxRequiredValidator } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { param } from 'jquery';
import { ToastrService } from 'ngx-toastr';
import { BaseStepModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';

@Component({
  selector: 'process-stepper',
  templateUrl: './process-stepper.component.html',
  styleUrls: ['./process-stepper.component.scss']
})
export class ProcessStepperComponent implements OnInit {
  listBaseStepCode: BaseStepModel[] = [];
  // currentBaseStep: BaseStepModel;
  baseStepCode: string = "";
  indexStep: number;
  constructor(
    public authService: AuthService,
    private bpService: BPService,
    public toast: ToastrService,
    // public translate: TranslateService, 
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    // public basicService: BasicService

  ) { 
    // this.activatedRoute.params.subscribe(params => {
    //   console.log(this.activatedRoute.snapshot)
    //   console.log(this.activatedRoute.url)

    // })
  }

  ngOnInit(): void {
    this.checkUrl()
    this.getListBaseStep();
    

  }
  checkUrl() {
    let url = this.routerService.url;
    url = url.replace('/major-handling/', "");
    url = url.replace('-', "_");

    let arr = url.split('?');

    this.baseStepCode = arr[0].toUpperCase();
    // console.log(this.baseStepCode)
  }
  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)
          this.listBaseStepCode = result.data
          for (let step of result.data) {
            if (step.code === this.baseStepCode) this.indexStep = step.seqNum;
          }
          // console.log(this.currentBaseStep)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
