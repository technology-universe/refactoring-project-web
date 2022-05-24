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
    EnterpriseReportTemplateModel,
    AdmstrProcedModel,
    UpdateProcessModel,
} from "../shared/models/bp.model";
import { BPService } from "../shared/services/bp.service";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ActivatedRoute, Router } from "@angular/router";
import { BasicService } from "@core/services/basic/basic.service";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import {
    FieldsModelColumn,
    LayerFieldsModel,
} from "@app/shared/models/layerlist.model";
import { FieldsService } from "@app/core/services/fields/fields.service";
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";

@Component({
    selector: "app-management",
    templateUrl: "./management.component.html",
    styleUrls: ["./management.component.scss"],
})
export class ManagementComponent implements OnInit {
    @ViewChild("managementReportStatusTypeId") _selectboxStatus: SelectboxWSearchComponent;

    listProcesses: EnterpriseReportTemplateModel[] = [];
    totalProcesses: number = 0;

    selectedAdmstrProcedSectorId: string = "";
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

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
    statusReportCode:string = "";

    constructor(
        public authService: AuthService,
        private bpService: BPService,
        public toast: ToastrService,
        public translate: TranslateService,
        private layerListService: LayerListService,
        private routerService: Router,
        public activatedRoute: ActivatedRoute,
        public fieldsService: FieldsService,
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
        this.getStatusForSelectbox();
        this.getObjFields(this.objClassCode, this.objClassSubCode);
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

    getObjFields(layerCode, layerSubCode) {
        this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.layerFields = result.data as FieldsModelColumn[];
                    this.layerFields.forEach((element) => {
                        let convertExtra = JSON.parse(element.extra);
                        if (convertExtra.isColumn > 0) {
                            let objTmp = {
                                code: element.code,
                                name: element.name,
                                className: convertExtra?.name ? convertExtra.name : "",
                                dataType: element.dataType,
                            };
                            this.dataField.push(objTmp);
                        }
                    });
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

    onChangeStatusSelectbox($event) {
        this.statusReportCode = $event.data.code;
        console.log($event);
        this.loadData(this.statusReportCode);
    }

    getStatusForSelectbox() {
        this.fieldsService.getStatusOfReportTemplate(this.typeCode).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.statusReportData = result.data;
                    this.statusReportData.unshift({
                        code: "all",
                        name: "Tất cả trạng thái"
                    });
                    console.log(this.statusReportData);
                    this._selectboxStatus.selectedRow(this.statusReportData[0]);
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

    loadData(statusReportCode: string) {
        let urlParams = "";
        if (statusReportCode !== "all") urlParams += `&statusCodes=${statusReportCode}`;
        this.isShowLoading = true;
        this.bpService.listPagingESRReportTemplate(this.page, this.sort, this.sortBy, this.searchKey, urlParams
        ).subscribe(
            (rs) => {
                this.isShowLoading = false;
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let data = result.data as ListPagingModel;

                    if (data.content)
                        this.listProcesses =
                            data.content as EnterpriseReportTemplateModel[];
                    this.totalProcesses = data.totalElements;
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
        this.loadData(this.statusReportCode);
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        console.log(this.searchKey);
        this.loadData(this.statusReportCode);
    }

    designFormReport($event) {
        console.log("designFormReport", $event);
        this.routerService.navigate(
            ["report-form/management/form-report-design"],
            { queryParams: {} }
        );
    }

    loadFormReport($event) {
        console.log("loadFormReport", $event);
        this.routerService.navigate(
            ["report-form/management/form-report-load"],
            { queryParams: {} }
        );
    }

    create() {
        console.log("create")
    }

    edit(proc: AdmstrProcedModel) {
        //open modal edit name
        // console.log("edit")
    }

    submitUpdateProcess($event) {
        // let id = $event.id;
        // let data = {
        //     name: $event.name,
        // } as UpdateProcessModel;
        // this.bpService.updateAdmstrProced(id, data).subscribe(
        //     (rs) => {
        //         let result = rs as ApiReturnModel;
        //         if (result.code == 0) {
        //             this.loadData(this.statusReportCode);
        //             this.toast.success(
        //                 this.translate.instant("process-management-edit_success")
        //             );
        //         } else {
        //             if (!this.authService.checkInvalidResponse(result))
        //                 this.toast.error(result.message);
        //         }
        //     },
        //     (error) => {
        //         this.toast.error(error.message);
        //     }
        // );
    }
}
