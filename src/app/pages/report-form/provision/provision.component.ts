import { Component, OnInit, ViewChild } from "@angular/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { ApiReturnModel, ChangeURLModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ActivatedRoute, Router } from "@angular/router";
import { BasicService } from "@core/services/basic/basic.service";
import { LayerFieldsModel } from "@app/shared/models/layerlist.model";
import { ReportManagementService } from "../shared/services/report-management.service";
import { ReportFormService } from "../shared/services/report-form.service";
import { ReportService } from '../shared/services/report.service';
import { saveAs } from 'file-saver';

@Component({
  selector: "app-provision",
  templateUrl: "./provision.component.html",
  styleUrls: ["./provision.component.scss"],
})
export class ProvisionComponent implements OnInit {

  currentMenuRoute: string = window.location.pathname;
  listProcesses: any[] = [];
  totalProcesses: number = 0;

  selectedAdmstrProcedSectorId: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";

  layerFields: LayerFieldsModel[];

  typeCode: string = "ESRReportTemplateStatus";
  objClassCode: string = "ESRReportTemplate";
  objClassSubCode: string = "";

  dataField: any[] = [];
  statusReportData: any[] = [];
  statusReportCode: string = "";
  statusShow: number = 1;
  isEnterprise: boolean = true;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private reportManagementService: ReportManagementService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    public reportFormService: ReportFormService,
    private reportService: ReportService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    });
  }

  ngOnInit(): void {
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
    this.getAccountRole();
  }

  getAccountRole() {
    let role = this.authService.getCurrentRole();
    if (role !== "ENTERPRISE") {
      this.isEnterprise = false;
    } else {
      this.isEnterprise = true;
    }
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [
    //   {
    //     key: "page",
    //     value: this.page,
    //   },
    //   {
    //     key: "sort",
    //     value: this.sort,
    //   },
    //   {
    //     key: "sortBy",
    //     value: this.sortBy,
    //   },
    //   {
    //     key: "searchKey",
    //     value: this.searchKey,
    //   },
    // ] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
      
  }

  loadData(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
    this.isShowLoading = true;
    this.reportManagementService.getESRReportAssignment(page, pageSize, sort, sortBy, searchKey).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data.content;
          this.changeUrl();
          if (data.length > 0) {
            this.listProcesses = data;
          }
          this.totalProcesses = data.length;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.isShowLoading = false;
        this.toast.error(error.message);
      }
    );
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }

  provide($event) {
    let id = $event.id;
    let businessCode = $event?.businessCode;
    let reportFormTemplateCode = $event?.reportTemplate?.code;
    this.routerService.navigate(["report-form/provision/provide", id], {
      queryParams: { reportFormTemplateCode: reportFormTemplateCode, businessCode: businessCode },
    });
  }

  submit($event) {
    // code: 1. xác nhận.  code: 2. từ chối.
    let id = $event.id;
    let bodyData = {
      "status": {
        "code": "1"
      }
    };
    this.reportFormService.updateReportAssignment(id, bodyData).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("business-report-successful_submission"));
          this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    )
  }

  handleExportPDF($event) {
    if (!$event.reportTemplate?.code || !$event.businessCode) {
      this.toast.error(this.translate.instant('Dữ liệu không hợp lệ'));
      return;
    }
    this.reportService.getAggregationFile('', '', '', $event.reportTemplate?.code, 'pdf', $event.businessCode).subscribe(rs => {
      saveAs(rs, `${$event.reportTemplate?.name || 'report' + new Date().getTime()}.pdf`);
    });
  }
}
