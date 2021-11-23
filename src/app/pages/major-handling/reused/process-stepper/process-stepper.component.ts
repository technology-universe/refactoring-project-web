import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BaseStepModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'process-stepper',
  templateUrl: './process-stepper.component.html',
  styleUrls: ['./process-stepper.component.scss']
})
export class ProcessStepperComponent implements OnInit {
  listBaseStepCode: BaseStepModel[] = [];
  baseStepCode: string = "";
  indexStep: number;
  constructor(
    public authService: AuthService,
    private bpService: BPService,
    public toast: ToastrService,
    public translate: TranslateService, 
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
  ) { }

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
  }

  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listBaseStepCode = result.data
          for (let step of result.data) {
            if (step.code === this.baseStepCode) this.indexStep = step.seqNum;
          }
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
