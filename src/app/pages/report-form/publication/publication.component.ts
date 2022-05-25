import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AdmstrProcedModel,EnterpriseReportTemplateModel } from '../shared/models/bp.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { FieldsModelColumn, LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { ReportManagementService } from '../shared/services/report-management.service';

@Component({
    selector: 'app-publication',
    templateUrl: './publication.component.html',
    styleUrls: ['./publication.component.scss']
})
export class PublicationComponent implements OnInit {
    currentMenuRoute: string = window.location.pathname;
    // listProcesses: AdmstrProcedModel[] = [];
    // totalProcesses: number = 0;
    // selectedAdmstrProcedSectorId: string = "";
    // scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
    // isShowLoading: boolean = false;
    // //pagination
    // page: number;
    // pageSize: number = 10;
    // //search
    // searchKey: string = "";
    // //sort
    // sort: string = "asc";
    // sortBy: string = "code";

    // @ViewChild(UpdateComponent) _updateModal: UpdateComponent;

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

    layerFields: any[] = [];

    typeCode: string = "ESRReportTemplateStatus";
    objClassCode: string = "ESRReportTemplate";
    objClassSubCode: string = "";

    dataField: any[] = [];
    statusReportData: any[] = [];
    statusReportCode: string = "";
    statusShow: number = 1;
    statusDesgin: number = 0;

    constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
        private layerListService: LayerListService,
        private routerService: Router,
        public reportManagementService: ReportManagementService,
        public activatedRoute: ActivatedRoute,
        public basicService: BasicService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "code";
        })
    }

    ngOnInit(): void {
        console.log(this.currentMenuRoute);
        this.getObjFields(this.objClassCode, this.objClassSubCode);
        this.loadData(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey)
    }

    publicForm($event) {
        let id = $event.id;
        this.routerService.navigate(["report-form/publication/public-report-form",id], {
            queryParams: {},
        });

    }

    StopForm($event) {
      let id = $event.id;
      console.log(id);

  }


    getObjFields(layerCode, layerSubCode) {
        this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.layerFields = result.data ;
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


    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [{
            key: "page",
            value: this.page
        }, {
            key: "sort",
            value: this.sort
        }, {
            key: "sortBy",
            value: this.sortBy
        }, {
            key: "searchKey",
            value: this.searchKey
        }] as ChangeURLModel[];
        this.basicService.replaceUrlParams(currentUrl, data);
    }

    loadData(page: number, pageSize: number, sort: string, sortBy: string, searchKey: string) {
        let urlParams = `&statusCodes=${this.statusDesgin},${this.statusShow}`;
        this.isShowLoading = true;
        this.reportManagementService.listPagingESRReportTemplate(page, pageSize, sort, sortBy, searchKey, urlParams).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data as ListPagingModel;
                this.changeUrl();
                if (data.content) this.listProcesses = data.content as EnterpriseReportTemplateModel[];
                this.totalProcesses = data.totalElements;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.isShowLoading = false;
            this.toast.error(error.message);
        })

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

    detail(proc: AdmstrProcedModel) {
        this.routerService.navigate(['major-handling/process-management/detail', proc.id], { queryParams: {} });
    }

    criteriaDetail(proc: AdmstrProcedModel) {
        this.routerService.navigate(['major-handling/process-management/criteria-detail', proc.id], { queryParams: {} });
    }

    edit(proc: AdmstrProcedModel) {
        //open modal edit name
        // this._updateModal.open(proc);
    }

    submitUpdateProcess($event) {
        // let id = $event.id;
        // let data = {
        //     name: $event.name
        // } as UpdateProcessModel;
        // this.bpService.updateAdmstrProced(id, data).subscribe(rs => {
        //     let result = rs as ApiReturnModel;
        //     if (result.code == 0) {
        //         this._updateModal.close();
        //         this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey);
        //         this.toast.success(this.translate.instant("process-management-edit_success"));
        //     } else {
        //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        //     }
        // }, error => {
        //     this.toast.error(error.message);
        // })

    }
}
