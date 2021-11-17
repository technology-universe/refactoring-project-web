import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BPService } from '../../shared/services/bp.service';
import { BaseStepModel } from '../../shared/models/bp.model';

@Component({
  selector: 'app-doc-assign',
  templateUrl: './doc-assign.component.html',
  styleUrls: ['./doc-assign.component.scss']
})
export class DocAssignComponent implements OnInit {
  baseStepCode: string = "DOC_ASSIGN";
  currentBaseStep: BaseStepModel = new BaseStepModel;

  constructor(public authService: AuthService,private bpService: BPService, public toast: ToastrService, public translate: TranslateService, 
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { }

  ngOnInit(): void {
    this.getListBaseStep();
  }

  getListBaseStep(){
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result.data)

          for (let step of result.data) {
            if (step.code === this.baseStepCode) this.currentBaseStep = step;
          }
          console.log(this.currentBaseStep)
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
