import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Location } from '@angular/common';
import { environment } from '@env/environment';

import { FileUploadComponent } from '@app/reused/file-upload/file-upload.component';
import { IconModel } from '../shared/models/icon.model';
import { IconService } from '../shared/services/icon.service';
import { IconCreateModalComponent } from './icon-create-modal/icon-create-modal.component';
import { ReportModel } from '../shared/models/report.model';
import { ReportService } from '../shared/services/report.service';
import { data } from 'jquery';

@Component({
  selector: 'app-icon',
  templateUrl: './icon.component.html',
  styleUrls: ['./icon.component.scss']
})
export class IconComponent implements OnInit {
  apiUrl = environment.SYSTEM_API_URL.slice(0, -1);

  icons: IconModel[] = [];
  reports: ReportModel[] = [];

  selectReportId: string;

  @ViewChild(FileUploadComponent) uploadFileModal;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteIconModal;
  title: string;
  subTitle: string;
  modalType: string;

	page: number = 1;
	pageSize: number = 10;
  
  active: string;
  isLoading: boolean;

  @ViewChild(IconCreateModalComponent) private iconCreateModalComponent: IconCreateModalComponent

  constructor(private iconService: IconService,
    private reportService: ReportService

    , private location: Location
    , private router: Router
    , public toast: ToastrService
    , private routerService: Router
    , public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit() {
    this.iconCreateModalComponent.passEntry.subscribe(() => {
      this.closeIconModal();
    })

  }

  changeTab($event) {
    this.active = $event.nextId;
  }

  loadData() {
    this.loadIcon();
    this.loadReport();
  }

  loadIcon() {
    try {
      this.iconService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.icons = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadReport() {
    try {
      this.reportService.getList().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.reports = result.data;
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  closeIconModal() {
    this.loadIcon();
  }

  createIcon() {
    this.openIconModal();
  }

  openIconModal() {
    this.iconCreateModalComponent.isCreatePage = true;

    this.iconCreateModalComponent.resetForm();
    this.iconCreateModalComponent.open();
  }

  editIcon(id: string) {
    this.iconCreateModalComponent.isCreatePage = false;
    this.iconCreateModalComponent.iconId = id;

    this.iconCreateModalComponent.loadData();
    this.iconCreateModalComponent.open();
  }

  deleteIcon(id: string) {
    this.title = "Xác nhận xóa icon này";
    this.subTitle = "Bạn có chắc chắn muốn xóa icon này";
    this.modalType = "delete";
    this.deleteIconModal.open(id);
  }

  submitIconDelete($event) {
    try {
      this.iconService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));
          this.loadIcon();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }

    this.deleteIconModal.close();
  }


  editReport(id: string) {
    this.selectReportId = id;
    this.uploadFileModal.open();
  }

  submitUploadFile($event) {
    if ($event) {
      let a = document.createElement('a');
      a.href = $event;
      let uploadPath = a.href.replace(a.origin, "");

      let selReport: ReportModel = this.reports.find(x => x.id == this.selectReportId);

      const reqObjectData = {
        "description": selReport.name,
        "path": uploadPath,
        "show": "1",
      }

      this.iconService.create(reqObjectData).subscribe(async rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("create-success"));

          // Update Icon cho report
          selReport.iconId = result.data.id
          const result2 = <ApiReturnModel>await this.reportService.update(selReport).toPromise();
          if (result.code == 0) {
            this.toast.success(this.translate.instant("create-success"));
          }

          this.loadData();

        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    }

    this.uploadFileModal.close();
  }
}
