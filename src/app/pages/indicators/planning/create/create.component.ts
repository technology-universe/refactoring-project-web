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

    @ViewChild('targetCreateModal') private targetCreateModal: TargetCreateModalComponent
    @ViewChild('PlanningSelectModal') private planningSelectModal: PlanningSelectModalComponent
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
            type: new FormControl("2", [Validators.required]),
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
        this.targetCreateModal.passEntry.subscribe(() => {
            this.closeTargetModal();
        })

        this.planningSelectModal.passEntry.subscribe(() => {
            this.closePlanModal();
        })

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
                        "forecastUnitId": pt.id,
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

    async loadData() {
        this.isLoading = true;
        try {
            const result = <ApiReturnModel>await this.planService.getDetail(this.planId).toPromise();
            if (result.code == 0) {
                this.planDetail = result.data;

                this.actionFormGroup.setValue({
                    "id": this.planDetail.id,
                    "type": this.planDetail.type,
                    "name": this.planDetail.name,
                    "reportId": this.planDetail.reportId,
                    "year": this.planDetail.year,
                    "origin": this.planDetail.origin,
                    "forecast": this.planDetail.forecast && this.planDetail.forecast.value ? this.planDetail.forecast.value : null,
                    "forecastUnitId": this.planDetail.forecast && this.planDetail.forecast.unit ? this.planDetail.forecast.unit.id : null,
                    "growthRate": this.planDetail.growthRate ? this.planDetail.growthRate : null,
                    "growthRateUnitId": this.planDetail.growthRateUnitId ? this.planDetail.growthRateUnitId : null
                });

                if(this.planDetail.report.reportType == "1") this.showOrigin = true; else this.showOrigin = false;
                this.reportId.disable();
                this.targetCreateModal.report = this.planDetail.report;
                this.targetCreateModal.loadIcon();
            } else {
                this.toast.error(result.message);
            }

            this.isLoading = false;
        } catch (error) {
            this.toast.error(error.message);
            this.isLoading = false;
        }
    }

    back() {
        this.routerService.navigate(['indicators/planning'], { queryParams: {} });
    }

    async submit() {
        this.isLoading = true;

        const form = this.actionFormGroup.value;
        let data = form as PlanModel;
        data.type = "2";
        data.name = data.name.trim().replace(/ +(?= )/g,'');
        data.forecast = undefined;
        data.forecastId = undefined;
        data.growthRateUnitId = (data.growthRateUnitId == '' ? null : data.growthRateUnitId);

        let forecast = this.forecast.value;
        let forecastUnitId  = this.forecastUnitId.value;
        
        if (data.id.toString() === '') {
            // Tạo mới
            try {
                // Tạo dự báo
                if (forecast) {
                    const reqObjectForecast = {
                        "planId": this.planId,
                        "value": forecast,
                        "unitId": forecastUnitId,
                        "unit": this.units.find(unit => unit.id === forecastUnitId)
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
                    "reportId": data.reportId,
                    "report": r,
                    "year": data.year.toString(),
                    "yearNew": this.years.find(year => year.year === data.year),
                    "origin": r.reportType == '1' ? data.origin.toString() : '',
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
                    this.routerService.navigate(['indicators/planning/update', this.planId], { queryParams: {} });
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
                data.forecastId = this.planDetail.forecastId;   
                if((forecast && forecastUnitId && !this.planDetail.forecast) 
                    || (forecast && forecastUnitId && (forecast != this.planDetail.forecast.value || forecastUnitId != this.planDetail.forecast.unit.id))) {
                    
                        const reqObjectForecast = {
                        "planId": this.planId,
                        "value": forecast,
                        "unitId": forecastUnitId,
                        "unit": this.units.find(unit => unit.id === forecastUnitId)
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
                data['report'] = this.reports.find(x => x.reportId == data.reportId);
                data['yearNew'] = this.years.find(year => year.year === data.year);
                data['originNew'] = this.origins.find(origin => origin.origin === data.origin);
                data['forecast'] = data.forecastId ? { id: data.forecastId } as any : undefined;
                data['growthRateUnit'] = data.growthRateUnitId ? { id: data.growthRateUnitId } as any : undefined;
                
                const result = <ApiReturnModel>await this.planService.update(data).toPromise();
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("update-success"));
                    this.routerService.navigate(['/indicators/planning'], {});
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
                order: jsonNode.order,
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
                planTargetId: jsonNode.planTargetId,
            }
        }
        return newNode;
    }

    loadNodes(showLoading: boolean) {
        if (!this.planId) return;

        try {
            if(showLoading) { this.isLoading = true; }
            
            this.targetService.search("order", "asc", this.searchKey, "", this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.targets = result.data;

                    this.treeService = new TreeService();
                    this.treeService.expandAll = true;
                    this.targets.forEach(x => {
                        let treeNode = this.json2TreeNode(x);
                        let treeNodeItem = new TreeNodeItem(x.planTargetId, x.parentId, treeNode);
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
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    openTargetModal() {
        this.targetCreateModal.isCreatePage = true;
        this.targetCreateModal.targetId = undefined;
        this.targetCreateModal.planId = this.planId;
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
        // this.targetCreateModal.loadNodes();
        this.targetCreateModal.open();
    }

    targetDelete(id: string) {
        this.title = "indicator-target-confirmdelete_title";
        this.subTitle = "indicator-target-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    async submitTargetDelete(targetId) {
        try {
            // Tìm tất cả node con cần xóa
            this.listToDelete = [];
            this.listToDelete.push(this.targets.find(x => x.id == targetId));
            this.submitTargetDelete_search(targetId);

            // Kiễm tra xem có node con nào đã nhập dữ liệu hay không
            for (let i = 0; i < this.listToDelete.length; ++i) {
                const result = <ApiReturnModel>await this.valueTargetService.search("","", "", this.planId, this.listToDelete[i].id, "", "").toPromise();
                if (result.code == 0) {
                    if(result.data.length > 0) {
                        //this.toast.error("Chỉ tiêu: \"" + this.listToDelete[i].name + "\" đã nhập dữ liệu báo cáo. Không thể xóa.");
                        this.toast.error("Đã nhập dữ liệu báo cáo cho chỉ tiêu. Không thể xóa.");
                        this.deleteModal.close();
                        return;
                    }
                } else {
                    this.toast.error(result.message);
                    this.deleteModal.close();
                    return;
                }
            }

            // Tiến hành xóa
            let hasError: boolean = false;
            for(let i = 0 ; i< this.listToDelete.length; ++i) {
                const target: TargetModel = this.listToDelete[i];
                const result = <ApiReturnModel>await this.targetService.delete(target.id).toPromise();
                if (result.code != 0) {
                    hasError = true;
                    this.toast.error(result.message);
                }
            }

            if(!hasError) {
                this.toast.success(this.translate.instant("delete-success"));
            }

            this.loadNodes(true);
        } catch (error) {
            this.toast.error(error.message);
        }

        this.deleteModal.close();
    }

    submitTargetDelete_search(targetid: string) {
        this.targets.forEach(x => {
            if(x.parentId == targetid) {
                this.listToDelete.push(x);
                this.submitTargetDelete_search(x.id);
            }
        });
    }


    openPlanModal() {
        this.planningSelectModal.planId = this.planId;
        this.planningSelectModal.reportId = this.planDetail.reportId;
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
            const result = <ApiReturnModel>await this.targetService.search("", "", "", "", $event).toPromise();
            if (result.code == 0) {
                let targets: TargetModel[] = result.data;

                let map: string[] = [];
                // Tạo cấp 1 làm gốc
                for (let i = 0; i < targets.length; ++i) {
                    const target = targets[i];
                    if (!target.parentId) {

                        const oldId = target.id;
                        target.sourceId = target.id;
                        target.id = undefined;
                        target.planId = this.planId;

                        const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
                        if (result2.code == 0) {
                            map[oldId] = result2.data.id;
                        }
                    }
                }

                // Tạp cấp 2
                for (let i = 0; i < targets.length; ++i) {
                    const target = targets[i];
                    if (target.parentId) {

                        const oldId = target.id;
                        target.sourceId = target.id
                        target.id = undefined;
                        target.planId = this.planId;
                        target.parentId = map[target.parentId];

                        const result2 = <ApiReturnModel>await this.targetService.create(target).toPromise();
                        if (result2.code == 0) {
                            map[oldId] = result2.data.id;
                        }
                    }
                }

            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.message);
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
            // Kiễm tra xem có target nào đã nhập liệu chưa
            for (let i = 0; i < this.targets.length; ++i) {
                const result = <ApiReturnModel>await this.valueTargetService.search("","", "", this.planId, this.targets[i].id, "", "").toPromise();
                if (result.code == 0) {
                    if(result.data.length > 0) {
                        //this.toast.error("Chỉ tiêu: \"" + this.targets[i].name + "\" đã nhập dữ liệu báo cáo. Không thể xóa.");
                        this.toast.error("Đã nhập dữ liệu báo cáo cho chỉ tiêu. Không thể xóa.");
                        this.isLoading = false;
                        return;
                    }
                } else {
                    this.toast.error(result.message);
                    this.isLoading = false;
                    return;
                }
            }

            // Tiến hành xóa Target
            let hasError: boolean = false;
            for (let i = 0; i < this.targets.length; ++i) {
                const result = <ApiReturnModel>await this.targetService.delete(this.targets[i].id).toPromise();
                if (result.code != 0) {
                    hasError = true;
                    this.toast.error(result.message);
                }
            }

            if (!hasError) {
                this.toast.success(this.translate.instant("delete-success"));
            }
        } catch (error) {
            this.toast.error(error.message);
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