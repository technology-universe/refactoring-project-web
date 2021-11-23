import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { SyncJobModel } from '../../../../shared/models/sync-job.model';
import { SyncJobService } from '../../../../shared/services/sync-job.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-job-detail',
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.scss']
})
export class JobDetailComponent implements OnInit {

  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  jobId: string;
  jobDetail: SyncJobModel = this.jobService.sampleJob
  constructor(public authService: AuthService, private jobService: SyncJobService, private routerService: Router, public toast: ToastrService, public translate: TranslateService, private activatedRoute: ActivatedRoute) {
    this.activatedRoute.params.subscribe(params => {
      this.jobId = params.id;
    })
   }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.jobService.getById(this.jobId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.jobDetail = result.data;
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

  delete() {
    this.title = "sync-config-job-confirmdelete_title";
    this.subTitle = "sync-config-job-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this.jobId);
  }

  edit() {
    this.routerService.navigate(['system-management/sync-config/job/update', this.jobId], {queryParams: {}});
  }

  submit(event) {
    this.deleteModal.close();
    try {
      this.jobService.delete(event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('mail-delete_success'));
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

  back() {
    this.routerService.navigate(['system-management/sync-config/job'], {queryParams: {}});
  }
}
