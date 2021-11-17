import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TargetCreateModalComponent } from '../target-create-modal/target-create-modal.component';
import { PlanningSelectModalComponent } from '../planning-select-modal/planning-select-modal.component';
import { PlanningForecastComponent } from '../planning-forecast/planning-forecast.component';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetModelListTarget } from '../../shared/models/target-listtarget.model';
import { TargetService } from '../../shared/services/target.service';
import { TimeService } from '../../shared/services/time.service';
import { YearModel } from '../../shared/models/year.model';
import { YearService } from '../../shared/services/year.service';
import { OriginModel } from '../../shared/models/origin.model';
import { OriginService } from '../../shared/services/origin.service';
import { UnitModel } from '../../../category/shared/models/unit.model';
import { UnitService } from '../../../category/shared/services/unit.service';
import { PlanForecastService } from '../../shared/services/plan-forecast.service';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    planId: string;
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    planDetail: PlanModel;
    targets: TargetModelListTarget[];

    treeNodes: TreeNode[] = [];
    treeService: TreeService;

    reports: ReportModel[] = [];
    years: YearModel[] = [];
    origins: OriginModel[] = [];
    units: UnitModel[] = [];

    @ViewChild('targetCreateModal') private targetCreateModal: TargetCreateModalComponent
    @ViewChild('PlanningSelectModal') private planningSelectModal: PlanningSelectModalComponent
    @ViewChild('PlanningForecastModal') private planningForecastModal: PlanningForecastComponent

    @ViewChild('confirmTargetDeleteModal') deleteModal;
    @ViewChild('confirmTargetDeleteAllModal') deleteAllModal;
    @ViewChild('confirmPlanSelectModal') confirmPlanSelectModal;
    title: string;
    subTitle: string;
    modalType: string;

    isLoading: boolean;
    scrollHeight: string;

    searchKey: string = "";

    constructor(public service: PlanService
        , public reportService: ReportService
        , public targetService: TargetService
        , public timeService: TimeService
        , public yearService: YearService
        , public originService: OriginService
        , public unitService: UnitService
        , public planForecastService: PlanForecastService

        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })

        this.checkUrl();
        this.treeService = new TreeService();
        this.treeService.expandAll = true;
    }

    ngOnInit() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required]),
            reportId: new FormControl('', [Validators.required]),
            report: new FormControl(''),
            year: new FormControl('', [Validators.required]),
            origin: new FormControl(''),
            forecast: new FormControl(''),
            forecastUnitId: new FormControl(''),
            growthRate: new FormControl(''),
            growthRateUnitId: new FormControl('')
        });

        this.initData();
        this.loadNodes(true);
    }

    ngAfterViewInit() {
        this.targetCreateModal.passEntry.subscribe(() => {
            this.closeTargetModal();
        })

        this.planningSelectModal.passEntry.subscribe(() => {
            this.closePlanModal();
        })

        this.planningForecastModal.passEntry.subscribe(() => {
            this.closeForecastModal();
        })

        //this.scrollHeight = (window.innerHeight - 505).toString() + "px";
        this.scrollHeight = (window.innerHeight - 520).toString() + "px"; 
    }

    checkUrl(){
        let activeUrl = this.routerService.url;
        if (activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    async initData() {
        await this.loadReport();
        await this.loadYear();
        await this.loadOrigin();
        await this.loadUnit();

        if (!this.isCreatePage && this.planId) {
            this.loadData();
        } else {
            const currentYearString: String = (new Date()).getFullYear().toString();
            let currentYear: YearModel = this.years.find(x => x.year == currentYearString)

            this.actionFormGroup.patchValue({
                name: this.reports[0].name,
                year: (currentYear ? currentYear.year : ''),
                origin: (this.origins ? this.origins[this.origins.length - 1].origin : '')
            })
        }
    }

    onReportChange(reportId: string) {
        let currentName = this.name.value;
        let checkName = this.reports.find(x => x.name == currentName);
        let selReport = this.reports.find(x => x.reportId == reportId);
        
        if (this.isCreatePage && checkName) {
            this.actionFormGroup.patchValue({
                "name": selReport.name,
            });
        }

        this.actionFormGroup.patchValue({
            "report": selReport.type
        });
    }

    search($event) {
        //this.searchKey = $event['search_string'];
        this.searchKey = decodeURIComponent($event['search_string']);
        this.loadNodes(false);
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get report() {
        return this.actionFormGroup.get('report');
    }

    get reportId() {
        return this.actionFormGroup.get('reportId');
    }

    get year() {
        return this.actionFormGroup.get('year');
    }

    get origin() {
        return this.actionFormGroup.get('origin');
    }

    get forecast() {
        return this.actionFormGroup.get('forecast');
    }

    get forecastUnitId() {
        return this.actionFormGroup.get('forecastUnitId');
    }

    get growthRate() {
        return this.actionFormGroup.get('growthRate');
    }

    get growthRateUnitId() {
        return this.actionFormGroup.get('growthRateUnitId');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    async loadReport() {
        try {
            const result = <ApiReturnModel>await this.reportService.getList().toPromise();
            if (result.code == 0) {
                this.reports = result.data;
                this.actionFormGroup.patchValue({
                    "report": this.reports[0].type,
                    "reportId": this.reports[0].reportId
                });
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    async loadYear() {
        try {
            const result = <ApiReturnModel>await this.yearService.getList().toPromise();
            if (result.code == 0) {
                this.years = result.data.filter(x => x.show == "1");
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    async loadOrigin() {
        try {
            const result = <ApiReturnModel>await this.originService.getList().toPromise();
            if (result.code == 0) {
                this.origins = result.data.filter(x => x.show == "1");
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    async loadUnit() {
        try {
            const result = <ApiReturnModel>await this.unitService.getList().toPromise();
            if (result.code == 0) {
                this.units = result.data;
                const pt = this.units.find(x => x.name == '%');
                if (pt) {
                    this.actionFormGroup.patchValue({
                        "growthRateUnitId": pt.id
                    });
                }
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    loadData() {
        this.isLoading = true;
        try {
            this.service.getDetail(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.planDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.planDetail.id,
                        "name": this.planDetail.name,
                        "reportId": this.planDetail.reportId,
                        "report": this.planDetail.report,
                        "year": this.planDetail.year,
                        "origin": this.planDetail.origin,
                        "forecast": this.planDetail.forecast ? this.planDetail.forecast : null,
                        "forecastUnitId": this.planDetail.forecastUnitId ? this.planDetail.forecastUnitId : null,
                        "growthRate": this.planDetail.growthRate ? this.planDetail.growthRate : null,
                        "growthRateUnitId": this.planDetail.growthRateUnitId ? this.planDetail.growthRateUnitId : null
                    });

                    this.report.disable();
                    this.reportId.disable();
                    this.targetCreateModal.reportId = this.planDetail.reportId;
                    this.targetCreateModal.loadIcon();
                } else {
                    this.toast.error(result.message);
                }
                this.isLoading = false;
            }, error => {
                this.toast.error(error.statusText);
                this.isLoading = false;
            })
        } catch (error) {
            this.toast.error(error.statusText);
            this.isLoading = false;
        }
    }

    back() {
        this.routerService.navigate(['indicators/planning'], { queryParams: {} });
    }

    async submit() {
        let hasError = false;
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;
        data.name = data.name.trim().replace(/ +(?= )/g,'');
        data.forecast = (data.forecast == "") ? null : data.forecast;
        data.forecastUnitId = (data.forecastUnitId == '' ? null : data.forecastUnitId);
        data.growthRateUnitId = (data.growthRateUnitId == '' ? null : data.growthRateUnitId);
        
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                data.report = this.reports.find(x => x.reportId == data.reportId).type;

                const reqObjectData = {
                    "name": data.name,
                    "reportId": data.reportId,
                    "report": data.report,
                    "year": data.year.toString(),
                    "origin": data.report == '1' ? data.origin.toString() : '',
                    "forecast": data.forecast,
                    "forecastUnitId": data.forecastUnitId,
                    "growthRate": data.growthRate,
                    "growthRateUnitId": data.growthRateUnitId,
                }

                this.isLoading = true;

                const result1 = <ApiReturnModel>await this.service.create(reqObjectData).toPromise();
                if (result1.code == 0) {
                    this.planId = result1.data.id;

                    // Forecast
                    const reqObjectData2 = {
                        "planId": this.planId,
                        "forecast": data.forecast,
                        "forecastUnitId": data.forecastUnitId,
                    }
                    const result2 = <ApiReturnModel>await this.planForecastService.create(reqObjectData2).toPromise();
                    if (result2.code == 0) { } else {
                        hasError = true;
                        this.toast.error(result2.message);
                    }
                } else {
                    hasError = true;
                    this.toast.error(result1.message);
                }

                if (!hasError) {
                    this.toast.success(this.translate.instant("create-success"));
                    this.routerService.navigate(['indicators/planning/update', this.planId], { queryParams: {} });
                }

                this.isLoading = false;
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.isLoading = true;

                data.report = null;
                data.reportId = null;

                const result1 = <ApiReturnModel>await this.service.update(data).toPromise();
                if (result1.code == 0) {
                    if (data.forecast != this.planDetail.forecast || data.forecastUnitId != this.planDetail.forecastUnitId) {
                        const reqObjectData2 = {
                            "planId": this.planId,
                            "forecast": data.forecast,
                            "forecastUnitId": data.forecastUnitId,
                        }

                        // Forecast
                        const result2 = <ApiReturnModel>await this.planForecastService.create(reqObjectData2).toPromise();
                        if (result2.code == 0) { } else {
                            hasError = true;
                            this.toast.error(result2.message);
                        }
                    }
                } else {
                    hasError = true;
                    this.toast.error(result1.message);
                }

                if (!hasError) {
                    this.toast.success(this.translate.instant("update-success"));
                    this.routerService.navigate(['/indicators/planning'], {});
                }

                this.isLoading = false;
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }


    // DropDown Tree
    json2TreeNode(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            key: jsonNode.id,
            label: jsonNode.name,

            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                name: jsonNode.name,
                description: jsonNode.description,

                valueUnitId: jsonNode.valueUnitId,
                valueUnitName: jsonNode.valueUnitName,
                valueTarget: jsonNode.valueTarget,
                valueForecast: jsonNode.valueForecast,

                amountUnitId: jsonNode.amountUnitId,
                amountUnitName: jsonNode.amountUnitName,
                amountTarget: jsonNode.amountTarget,
                amountForecast: jsonNode.amountForecast,

                parentId: jsonNode.parentId,
            }
        }
        return newNode;
    }

    loadNodes(showLoading: boolean) {
        if (!this.planId) return;

        try {
            if(showLoading) { this.isLoading = true; }
            
            this.targetService.getByPlanId(this.planId, this.searchKey).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.targets = result.data;

                    this.treeService = new TreeService();
                    this.treeService.expandAll = true;
                    this.targets.forEach(x => {
                        let treeNode = this.json2TreeNode(x);
                        let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    });
                    this.treeService.buildTree();

                    this.treeNodes = this.treeService.treeNodes;

                } else {
                    this.toast.error(result.message);
                }
                if(showLoading) { this.isLoading = false; }
            }, error => {
                this.toast.error(error.statusText);
                if(showLoading) { this.isLoading = false; }
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    openTargetModal() {
        this.targetCreateModal.isCreatePage = true;
        this.targetCreateModal.targetId = undefined;
        this.targetCreateModal.planId = this.planId;
        this.targetCreateModal.reportId = this.planDetail.reportId;
        this.targetCreateModal.report = this.planDetail.report;

        this.targetCreateModal.resetForm();
        this.targetCreateModal.resetView();
        this.targetCreateModal.loadNodes();
        this.targetCreateModal.open();
    }

    closeTargetModal() {
        this.loadNodes(true);
    }

    targetEdit(id: string) {
        this.targetCreateModal.isCreatePage = false;
        this.targetCreateModal.targetId = id;
        this.targetCreateModal.planId = this.planId;
        this.targetCreateModal.report = this.planDetail.report;

        this.targetCreateModal.resetView();
        this.targetCreateModal.loadData();
        this.targetCreateModal.loadNodes();
        this.targetCreateModal.open();
    }

    targetDelete(id: string) {
        this.title = "indicator-target-confirmdelete_title";
        this.subTitle = "indicator-target-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submitTargetDelete($event) {
        try {
            this.targetService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.loadNodes(true);
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.deleteModal.close();
    }

    openPlanModal() {
        this.planningSelectModal.planId = this.planId;
        this.planningSelectModal.selectedPlanId = null;

        this.planningSelectModal.loadData();
        this.planningSelectModal.open();
    }

    closePlanModal() {
        if (this.planningSelectModal.selectedPlanId) {
            this.title = "Nhập chỉ tiêu";
            this.subTitle = "Bạn có chắc chắn muốn nhập chỉ tiêu từ kế hoạch này?";
            this.modalType = "insert";

            this.confirmPlanSelectModal.open(this.planningSelectModal.selectedPlanId);
        }
    }

    async submitPlanSelect($event) {
        this.confirmPlanSelectModal.close();
        this.isLoading = true;

        try {
            const result = <ApiReturnModel>await this.targetService.getByPlanId($event, '').toPromise();
            if (result.code == 0) {
                let targets: TargetModel[] = result.data;

                let map: string[] = [];
                for (let i = 0; i < targets.length; ++i) {
                    const target = targets[i];
                    if (!target.parentId) {

                        const oldId = target.id;
                        target.sourceId = target.id;
                        target.id = undefined;
                        target.planId = this.planId;

                        const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
                        map[oldId] = result2.data.id;
                    }
                }

                for (let i = 0; i < targets.length; ++i) {
                    const target = targets[i];
                    if (target.parentId) {

                        const oldId = target.id;
                        target.sourceId = target.id
                        target.id = undefined;
                        target.planId = this.planId;
                        target.parentId = map[target.parentId];

                        const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
                        map[oldId] = result2.data.id;
                    }
                }

            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.isLoading = false;
        this.loadNodes(true);
    }

    targetDeleteAll() {
        this.title = "indicator-target-confirmdelete_title";
        this.subTitle = "Bạn có chắc chắn muốn xóa toàn bộ chỉ tiêu?";
        this.modalType = "delete";
        this.deleteAllModal.open();
    }

    async submitTargetDeleteAll() {
        this.deleteAllModal.close();
        this.isLoading = true;

        try {
            let hasError: boolean = false;
            for (let i = 0; i < this.targets.length; ++i) {
                const result = <ApiReturnModel>await this.targetService.delete(this.targets[i].id).toPromise();
                if (result.code == 0) {

                } else {
                    hasError = true;
                    this.toast.error(result.message);
                }
            }

            if (!hasError) {
                this.toast.success(this.translate.instant("delete-success"));
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.isLoading = false;
        this.loadNodes(true);
    }

    openForecastModal() {
        this.planningForecastModal.planId = this.planId;

        if(this.planId) {
            this.planningForecastModal.loadData();
        }
        this.planningForecastModal.open();
    }

    closeForecastModal() {

    }

}