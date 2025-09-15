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

    type: string;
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
    showOrigin: boolean;
    searchKey: string = "";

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

        this.activatedRoute.queryParams.subscribe(params => {
            this.type = params['type'];
        });

        this.checkUrl();
        this.treeService = new TreeService();
        this.treeService.expandAll = true;
        this.showOrigin = false;
    }

    ngOnInit() {
        let year = (new Date()).getFullYear().toString();

        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            type: new FormControl(this.type, [Validators.required]),
            name: new FormControl('', [Validators.required]),
            reportId: new FormControl('', [Validators.required]),
            year: new FormControl(''),
            fromYear: new FormControl(year),
            toYear: new FormControl(year),
            origin: new FormControl(''),

            forecastUnitId: new FormControl(''),
            q1: new FormControl(''),
            q2: new FormControl(''),
            q3: new FormControl(''),
            q4: new FormControl(''),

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
            const currentYearString = (new Date()).getFullYear().toString();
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
            this.toast.error(error.message);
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
            this.toast.error(error.message);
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
            this.toast.error(error.message);
        }
    }

    async loadUnit() {
        try {
            const result = <ApiReturnModel>await this.unitService.getList('','','').toPromise();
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
            this.toast.error(error.message);
        }
    }

    loadData() {
        this.isLoading = true;
        this.planService.getDetail(this.planId).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.planDetail = result.data;
                this.type = this.planDetail.type;

                this.actionFormGroup.setValue({
                    "id": this.planDetail.id,
                    "type": this.planDetail.type,
                    "name": this.planDetail.name,
                    "reportId": this.planDetail.reportId,
                    "year": this.planDetail.year,
                    "fromYear": this.planDetail.fromYear,
                    "toYear": this.planDetail.toYear,
                    "origin": this.planDetail.origin,
                    
                    "forecastUnitId": this.planDetail.forecast && this.planDetail.forecast.unit ? this.planDetail.forecast.unit.id : null,
                    "q1": this.planDetail.forecast && this.planDetail.forecast.q1 ? this.planDetail.forecast.q1 : null,
                    "q2": this.planDetail.forecast && this.planDetail.forecast.q2 ? this.planDetail.forecast.q2 : null,
                    "q3": this.planDetail.forecast && this.planDetail.forecast.q3 ? this.planDetail.forecast.q3 : null,
                    "q4": this.planDetail.forecast && this.planDetail.forecast.q4 ? this.planDetail.forecast.q4 : null,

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
            this.toast.error(error.message);
            this.isLoading = false;
        })
    }

    back() {
        this.routerService.navigate(['indicators/planning-forecast'], { queryParams: {} });
    }

    async submit() {
        this.isLoading = true;

        const form = this.actionFormGroup.value;
        let data = form as PlanModel;
        data.name = data.name.trim().replace(/ +(?= )/g,'');
        data.forecast = undefined;
        data.forecastId = undefined;
        data.growthRateUnitId = (data.growthRateUnitId == '' ? null : data.growthRateUnitId);

        let forecastUnitId  = this.actionFormGroup.get('forecastUnitId').value;
        let q1 = this.actionFormGroup.get('q1').value;
        let q2 = this.actionFormGroup.get('q2').value;
        let q3 = this.actionFormGroup.get('q3').value;
        let q4 = this.actionFormGroup.get('q4').value;

        if(data.type == '1') {
            data.year = undefined;
            data.fromYear = data.fromYear ? data.fromYear.toString() : undefined;
            data.toYear = data.toYear ? data.toYear.toString() : undefined;
        } else {
            data.year = data.year ? data.year.toString() : undefined;
            data.fromYear = undefined;
            data.toYear = undefined;
        }
        
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                // Tạo dự báo
                if (q1 || q2 || q3 || q4) {
                    const reqObjectForecast = {
                        "planId": this.planId,
                        "plan": this.planId ? { id: this.planId } : undefined,
                        "value": null,
                        "q1": q1,
                        "q2": q2,
                        "q3": q3,
                        "q4": q4,
                        "unitId": forecastUnitId,
                        "unit": this.units.find(unit => unit.id === forecastUnitId),
                    }
                    const resultForecast = <ApiReturnModel>await this.planForecastService.create(reqObjectForecast).toPromise();
                    if (resultForecast.code == 0) { 
                        data.forecastId = resultForecast.data.id;
                    } else {
                        this.toast.error(resultForecast.message);
                        return;
                    }
                }

                let r = this.reports.find(x => x.reportId == data.reportId);

                const reqObjectData = {
                    "type": data.type,
                    "name": data.name,
                    "report": r,
                    "reportId": data.reportId,
                    "year": data.year,
                    "yearNew": this.years.find(year => year.year === data.year),
                    "fromYear": data.fromYear,
                    "toYear": data.toYear,
                    "origin": r.reportType == '1' && data.type == '2' ? data.origin : '',
                    "originNew": this.origins.find(origin => origin.origin === data.origin),
                    "forecastId": data.forecastId,
                    "forecast": data.forecastId ? { id: data.forecastId } : undefined,
                    "growthRate": data.growthRate,
                    "growthRateUnitId": data.growthRateUnitId,
                    "growthRateUnit": data.growthRateUnitId ? { id: data.growthRateUnitId } : undefined,
                }
                
                this.isLoading = true;

                const result = <ApiReturnModel>await this.planService.create(reqObjectData).toPromise();
                if (result.code == 0) {
                    this.planId = result.data.id;
                    this.toast.success(this.translate.instant("create-success"));
                    this.routerService.navigate(['indicators/planning-forecast/update', this.planId], { queryParams: {} });
                } else {
                    this.toast.error(result.message);
                }

                this.isLoading = false;
            } catch (error) {
                this.isLoading = false;
                this.toast.error(error.message);
            }
        } else {
            // Cập nhật
            try {
                // Tạo dự báo
                //data.forecastId = this.planDetail.forecastId;
                let isCreateForecast: boolean = false;
                if(!this.planDetail.forecastId) {
                    if (q1 || q2 || q3 || q4) {
                        isCreateForecast = true;
                    }
                } else {
                    if (this.planDetail.forecast.unitId != forecastUnitId ||
                            this.planDetail.forecast.q1 != q1 || 
                            this.planDetail.forecast.q2 != q2 || 
                            this.planDetail.forecast.q3 != q3 || 
                            this.planDetail.forecast.q4 != q4) {
                        isCreateForecast = true;
                    }
                }

                if(isCreateForecast) {
                        const reqObjectForecast = {
                        "planId": this.planId,
                        "plan": this.planId ? { id: this.planId } : undefined,
                        "value": null,
                        "q1": q1,
                        "q2": q2,
                        "q3": q3,
                        "q4": q4,
                        "unitId": forecastUnitId,
                        "unit": this.units.find(unit => unit.id === forecastUnitId),
                    }
                    const resultForecast = <ApiReturnModel>await this.planForecastService.create(reqObjectForecast).toPromise();
                    if (resultForecast.code == 0) {
                        data.forecastId = resultForecast.data.id;
                    } else {
                        this.toast.error(resultForecast.message);
                        return;
                    }
                }

                data.reportId = null;
                data.forecast= data.forecastId ? { id: data.forecastId } as any : undefined;
                data.growthRateUnit= data.growthRateUnitId ? { id: data.growthRateUnitId } as any : undefined;
                data['originNew']= this.origins.find(origin => origin.origin === data.origin) as any;
                data['yearNew']= this.years.find(year => year.year === data.year) as any;
                
                const result = <ApiReturnModel>await this.planService.update(data).toPromise();
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("update-success"));
                    this.routerService.navigate(['/indicators/planning-forecast'], {});
                } else {
                    this.toast.error(result.message);
                }

                this.isLoading = false;
            } catch (error) {
                this.isLoading = false;
                this.toast.error(error.message);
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
            this.toast.error(error.message);
            if(showLoading) { this.isLoading = false; }
        })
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