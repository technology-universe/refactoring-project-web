import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { PlanningForecastModalComponent } from '../planning-forecast-modal/planning-forecast-modal.component';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { ValueTargetService } from '../../shared/services/value-target.service';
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
    targets: TargetModel[];

    treeNodes: TreeNode[] = [];
    treeService: TreeService;

    reports: ReportModel[] = [];
    years: YearModel[] = [];
    origins: OriginModel[] = [];
    units: UnitModel[] = [];

    @ViewChild('PlanningForecastModal') private planningForecastModal: PlanningForecastModalComponent

    @ViewChild('confirmTargetDeleteModal') deleteModal;
    @ViewChild('confirmTargetDeleteAllModal') deleteAllModal;
    @ViewChild('confirmPlanSelectModal') confirmPlanSelectModal;
    title: string;
    subTitle: string;
    modalType: string;

    isLoading: boolean;
    scrollHeight: string;
    showOrigin: boolean;
    searchKey: string = "";

    listToDelete: TargetModel[] = [];

    constructor(private planService: PlanService
        , private reportService: ReportService
        , private targetService: TargetService
        , private valueTargetService: ValueTargetService
        , private yearService: YearService
        , private originService: OriginService
        , private unitService: UnitService
        , private planForecastService: PlanForecastService

        , private toast: ToastrService
        , private routerService: Router
        , private activatedRoute: ActivatedRoute
        , private translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })

        this.checkUrl();
        this.treeService = new TreeService();
        this.treeService.expandAll = true;
        this.showOrigin = false;
    }

    ngOnInit() {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required]),
            reportId: new FormControl('', [Validators.required]),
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

        this.planningForecastModal.passEntry.subscribe(() => {
            this.closeForecastModal();
        })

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

        if(selReport.reportType == "1")  this.showOrigin = true; else this.showOrigin = false;
    }

    search($event) {
        this.searchKey = $event['search_string'];
        //this.searchKey = decodeURIComponent($event['search_string']);
        this.loadNodes(false);
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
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
            this.planService.getDetail(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.planDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.planDetail.id,
                        "name": this.planDetail.name,
                        "reportId": this.planDetail.reportId,
                        "year": this.planDetail.year,
                        "origin": this.planDetail.origin,
                        "forecast": this.planDetail.forecast ? this.planDetail.forecast.value : null,
                        "forecastUnitId": this.planDetail.forecast && this.planDetail.forecast.unit ? this.planDetail.forecast.unit.id : null,
                        "growthRate": this.planDetail.growthRate ? this.planDetail.growthRate : null,
                        "growthRateUnitId": this.planDetail.growthRateUnitId ? this.planDetail.growthRateUnitId : null
                    });

                    if(this.planDetail.report.reportType == "1") this.showOrigin = true; else this.showOrigin = false;
                    this.reportId.disable();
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
        /* let hasError = false;
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;
        data.name = data.name.trim().replace(/ +(?= )/g,'');
        data.forecast = (data.forecast == "") ? null : data.forecast;
        data.forecastUnitId = (data.forecastUnitId == '' ? null : data.forecastUnitId);
        data.growthRateUnitId = (data.growthRateUnitId == '' ? null : data.growthRateUnitId);
        
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                let r = this.reports.find(x => x.reportId == data.reportId);

                const reqObjectData = {
                    "name": data.name,
                    "reportId": data.reportId,
                    "year": data.year.toString(),
                    "origin": r.reportType == '1' ? data.origin.toString() : '',
                    "forecast": data.forecast,
                    "forecastUnitId": data.forecastUnitId,
                    "growthRate": data.growthRate,
                    "growthRateUnitId": data.growthRateUnitId,
                }
                
                this.isLoading = true;

                const result1 = <ApiReturnModel>await this.planService.create(reqObjectData).toPromise();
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

                data.reportId = null;
                
                const result1 = <ApiReturnModel>await this.planService.update(data).toPromise();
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
        */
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
                valueUnitName: jsonNode.valueUnit ? jsonNode.valueUnit.name : "",
                valueTarget: jsonNode.valueTarget,
                valueForecast: jsonNode.valueForecast,

                amountUnitId: jsonNode.amountUnitId,
                amountUnitName: jsonNode.amountUnit ? jsonNode.amountUnit.name : "",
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
            
            this.targetService.search("", "asc", this.searchKey, "", this.planId).subscribe(rs => {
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