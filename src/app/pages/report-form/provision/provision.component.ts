import { Component, OnInit, ViewChild } from "@angular/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import {
    ApiReturnModel,
    ChangeURLModel,
    ListPagingModel,
} from "@shared/models/global.model";
import {
    AdmstrProcedSectorModel,
    AdmstrProcedModel,
    UpdateProcessModel,
    EnterpriseReportTemplateModel,
} from "../shared/models/bp.model";
import { BPService } from "../shared/services/bp.service";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ActivatedRoute, Router } from "@angular/router";
import { BasicService } from "@core/services/basic/basic.service";
import { UpdateComponent } from "./update/update.component";
import {
    FieldsModelColumn,
    LayerFieldsModel,
} from "@app/shared/models/layerlist.model";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import { ReportManagementService } from "../shared/services/report-management.service";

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

    constructor(
        public authService: AuthService,
        private bpService: BPService,
        public toast: ToastrService,
        public translate: TranslateService,
        private layerListService: LayerListService,
        private reportManagementService: ReportManagementService,
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public basicService: BasicService
    ) {
        this.activatedRoute.queryParams.subscribe((data) => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        });
    }

    ngOnInit(): void {
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
    }


    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [
            {
                key: "page",
                value: this.page,
            },
            {
                key: "sort",
                value: this.sort,
            },
            {
                key: "sortBy",
                value: this.sortBy,
            },
            {
                key: "searchKey",
                value: this.searchKey,
            },
        ] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
    }

    loadData(page: number, sort: string, sortBy: string, searchKey: string) {
        let urlParams = `&statusCodes=${this.statusShow}`;
        this.isShowLoading = true;
        this.reportManagementService.getESRReportAssignment().subscribe(
            (rs) => {
                this.isShowLoading = false;
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data;
                    this.changeUrl();
                    if (data.length > 0)
                        this.listProcesses = data;
                    this.totalProcesses = data.length;
                    console.log(this.listProcesses);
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
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
    }


    provide($event) {
        let id = $event.id;
        console.log(id);
        this.routerService.navigate(["report-form/provision/provide", id], {
            queryParams: {},
        });
    }
}
