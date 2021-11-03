import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AdmstrProcedModel, ProcStepModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  selectedProcess: AdmstrProcedModel = new AdmstrProcedModel;
  selectedProcessId: string = "";

  listProcSteps: ProcStepModel[] = [];
  isShowLoading: boolean = false;

  constructor(public authService: AuthService,private bpService: BPService, public toast: ToastrService, public translate: TranslateService, 
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService) { 
      this.activatedRoute.params.subscribe(params => {
        this.selectedProcessId = params.id;
      })
    }

  ngOnInit(): void {
    this.getProcessById(this.selectedProcessId)
  }

  getProcessById(id: string){
    try {
      this.bpService.readAdmstrProced(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedProcess = result.data as AdmstrProcedModel;
          this.getProcStep(this.selectedProcess);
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

  getProcStep(proc: AdmstrProcedModel){
    try {
      this.bpService.listProcSteps(proc.admstrProcedSectorId, proc.id, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listProcSteps = result.data as ProcStepModel[];
          console.log(this.listProcSteps)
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

  back(){
    this.routerService.navigate(['major-handling/process-management'], {queryParams: {}});
  }

}
