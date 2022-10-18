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
    EnterpriseReportTemplateModel
} from "../shared/models/bp.model";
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
import { ReportManagementService } from "../shared/services/report-management.service";
import { ConfirmModalComponent } from "@app/reused/confirm-modal/confirm-modal.component";

@Component({
    selector: "app-management",
    templateUrl: "./management.component.html",
    styleUrls: ["./management.component.scss"],
})
export class ManagementComponent implements OnInit {
    @ViewChild("managementReportStatusTypeId") _selectboxStatus: SelectboxWSearchComponent;
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    currentMenuRoute: string = window.location.pathname;
    listProcesses: EnterpriseReportTemplateModel[] = [];
    totalProcesses: number = 0;

    selectedAdmstrProcedSectorId: string = "";
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    id: string = "";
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

    constructor(
        public authService: AuthService,
        private reportManagementService: ReportManagementService,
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
        // let currentUrl = window.location.pathname;
        // let data = [
        //     {
        //         key: "page",
        //         value: this.page,
        //     },
        //     {
        //         key: "sort",
        //         value: this.sort,
        //     },
        //     {
        //         key: "sortBy",
        //         value: this.sortBy,
        //     },
        //     {
        //         key: "searchKey",
        //         value: this.searchKey,
        //     },
        // ] as ChangeURLModel[];
        // this.basicService.replaceUrlParams(currentUrl, data);

        this.routerService.navigate(
            [],  // Remain on current route
            {
              relativeTo: this.activatedRoute,
              queryParams: {
                page: this.page,
                sort: this.sort,
                sortBy: this.sortBy,
                searchKey: this.searchKey
              },
              queryParamsHandling: 'merge'  // Merge new params with existing params
            })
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
                    this.dataField.push({
                        code: "ActionButton",
                        name: "Thao tác",
                        className: "",
                        dataType: "Button",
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
                        name: "Tất cả trạng thái",
                    });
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
        if (statusReportCode !== "all")
            urlParams += `&statusCodes=${statusReportCode}`;

        this.isShowLoading = true;
        this.reportManagementService.listPagingESRReportTemplate(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, urlParams)
            .subscribe(
                (rs) => {
                    this.isShowLoading = false;
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        let data = result.data as ListPagingModel;
                        if (data.content) {
                            this.listProcesses = data.content;
                        }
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
        this.loadData(this.statusReportCode);
    }

    designFormReport($event) {
        let id = $event.id;
        this.routerService.navigate(["report-form/management/form-report-design", id], {
            queryParams: {},
        });
    }

    loadFormReport($event) {
        let code = $event.code;
        this.routerService.navigate(["report-form/management/form-report-load", code], {
            queryParams: {},
        });
    }

    create() {
        this.routerService.navigate(["report-form/management/create"], {
            queryParams: {},
        });
    }

    editForm($event) {
        let id = $event.id;
        this.routerService.navigate(["report-form/management/update", id], {
            queryParams: {},
        });
    }

    showOrHide($event) {
        console.log("showOrHide", $event);
    }

    deleteForm($event) {
        let id = $event.id;
        this.id = id;
        this.title = "extended-management-delete-title";
        this.subTitle = "extended-management-delete-confirm";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit(event) {
        this.deleteModal.close();
        this.reportManagementService.deleteReportTemplateById(this.id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant('extended-management-delete-success'));
                this.loadData(this.statusReportCode);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    viewForm($event) {
        let id = $event.id;
        this.routerService.navigate(["report-form/management/detail", id], {
            queryParams: {},
        });
    }
}
