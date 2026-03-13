import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@core/services/basic/basic.service';
import { ReportManagementService } from '../shared/services/report-management.service';
import { ReportFormService } from '../shared/services/report-form.service';
import { ReportService } from '../shared/services/report.service';
import { saveAs } from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-reporting',
  templateUrl: './reporting.component.html',
  styleUrls: ['./reporting.component.scss'],
})
export class ReportingComponent implements OnInit {
  //#region Binding

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  listProcesses: any[] = [];
  totalProcesses: number = 0;

  loading: boolean = false;
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  searchKey$ = new Subject<string>();
  sort: string = 'asc';
  sortBy: string = 'name';

  isEnterprise: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private reportManagementService: ReportManagementService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private basicService: BasicService,
    private reportFormService: ReportFormService,
    private reportService: ReportService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'name';
    });

    this.searchKey$.pipe(debounceTime(300)).subscribe((searchKey) => {
      this.searchKey = searchKey;
      this._loadData(1);
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadData(
      this.page,
      this.pageSize,
      this.sort,
      this.sortBy,
      this.searchKey
    );
    this.getAccountRole();
  }

  //#endregion

  //#region Events

  handleLoadReportForms($event: LazyLoadEvent) {
    this._loadData(+$event.first / this.pageSize + 1);
  }

  handleProvide($event) {
    if (!$event)
      this.toast.error('Dữ liệu không hợp lệ. Vui lòng làm mới lại trang!');

    const businessCode = $event.businessCode;
    const reportFormTemplateCode = $event.report?.code;
    const reportFormTemplateId = $event.report?.id;
    this.routerService.navigate(
      ['report-form-v2/provision/provide', reportFormTemplateId],
      {
        queryParams: {
          reportFormTemplateCode: reportFormTemplateCode,
          businessCode: businessCode,
        },
      }
    );
  }

  handleSubmit($event) {
    // code: 1. xác nhận.  code: 2. từ chối.
    const id = $event.id;
    const bodyData = {
      status: {
        code: '1',
      },
    };
    this.reportFormService.updateReportAssignment(id, bodyData).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('business-report-successful_submission')
          );
          this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  handleExportPDF($event) {
    if (!$event.report?.code || !$event.businessCode) {
      this.toast.error(this.translate.instant('Dữ liệu không hợp lệ'));
      return;
    }
    this.reportService
      .getAggregationFile(
        '',
        '',
        '',
        $event.report?.code,
        'pdf',
        $event.businessCode
      )
      .subscribe((rs) => {
        saveAs(
          rs,
          `${$event.report?.name || 'report' + new Date().getTime()}.pdf`
        );
      });
  }

  //#endregion

  //#region Remote

  private _loadData(
    page: number,
    pageSize: number = this.pageSize,
    sort: string = this.sort,
    sortBy: string = this.sortBy,
    searchKey: string = this.searchKey
  ) {
    this.loading = true;
    this.reportManagementService
      .getESRReportAssignment(page, pageSize, sort, sortBy, searchKey)
      .subscribe(
        (rs) => {
          this.loading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data.content;
            this.changeUrl();
            this.listProcesses = data;
            this.totalProcesses = data.length;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.loading = false;
          this.toast.error(error.message);
        }
      );
  }

  //#endregion

  //#region Operators

  getAccountRole() {
    const role = this.authService.getCurrentRole();
    if (role !== 'ENTERPRISE') {
      this.isEnterprise = false;
    } else {
      this.isEnterprise = true;
    }
  }

  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  getStatusColor(statusCode: string): string {
    switch (statusCode) {
      case '0':
        return 'info';
      case '1':
        return 'success';
      case '2':
        return 'dark';

      default:
        return 'secondary';
    }
  }

  //#endregion
}
