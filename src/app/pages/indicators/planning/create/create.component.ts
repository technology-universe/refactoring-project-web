import { Component, OnInit, ViewChild, Input, Output } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetModelListTarget } from '../../shared/models/target-listtarget.model';
import { TargetService } from '../../shared/services/target.service';
import { TimeService } from '../../shared/services/time.service';
import { TargetCreateModalComponent } from '../target-create-modal/target-create-modal.component';
import { PlanningSelectModalComponent } from '../planning-select-modal/planning-select-modal.component';
import { YearModel } from '../../shared/models/year.model';
import { YearService } from '../../shared/services/year.service';
import { OriginModel } from '../../shared/models/origin.model';
import { OriginService } from '../../shared/services/origin.service';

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

    treeNodes: TreeNode[] = [];
    treeService: TreeService;

    reports: ReportModel[] = [];
    years: YearModel[] = [];
    origins: OriginModel[] = []

    @ViewChild('targetCreateModal') private targetCreateModal: TargetCreateModalComponent
    @ViewChild('PlanningSelectModal') private planningSelectModal: PlanningSelectModalComponent

    @ViewChild('confirmTargetDeleteModal') deleteModal;
    @ViewChild('confirmPlanSelectModal') confirmPlanSelectModal;
    title: string;
    subTitle: string;
    modalType: string;

    isLoading: boolean;
    scrollHeight: string;

    constructor(public service: PlanService
        , public reportService: ReportService
        , public targetService: TargetService
        , public timeService: TimeService
        , public yearService: YearService
        , public originService: OriginService

        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                if (val.url.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
        this.treeService = new TreeService();
        this.treeService.expandAll = true;
    }

    ngOnInit() {
        this.reports = this.reportService.getList();

        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required]),
            report: new FormControl(this.reports[0].id, [Validators.required]),
            year: new FormControl('', [Validators.required]),
            origin: new FormControl('')
        });

        this.initData();
        this.loadNodes();
    }

    async initData() {
        await this.loadYear();
        await this.loadOrigin();

        if (!this.isCreatePage && this.planId) {
            this.loadData();
        } else {        
            const currentYearString: String = (new Date()).getFullYear().toString();
            let currentYear : YearModel = this.years.find(x => x.year == currentYearString)
            
            this.actionFormGroup.patchValue({
                name: this.reports[0].name,
                year: (currentYear ? currentYear.year : ''),
                origin: (this.origins ? this.origins[this.origins.length - 1].origin : '')
            })
        }
    }

    ngAfterViewInit() {
        this.targetCreateModal.passEntry.subscribe(() => {
            this.closeTargetModal();
        })

        this.planningSelectModal.passEntry.subscribe(() => {
            this.closePlanModal();
        })

        this.scrollHeight = (window.innerHeight - 470).toString() + "px";
    }

    onReportChange(reportId: string) {
        if (this.isCreatePage) {
            this.actionFormGroup.patchValue({
                "name": this.reports.find(x => x.id == reportId).name
            });
        }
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

    get year() {
        return this.actionFormGroup.get('year');
    }

    get origin() {
        return this.actionFormGroup.get('origin');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    async loadYear() {
        try {
            const result = <ApiReturnModel>await this.yearService.getList().toPromise();
            if (result.code == 0) {
                this.years = result.data;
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
                this.origins = result.data;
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
                        "report": this.planDetail.report,
                        "year": this.planDetail.year,
                        "origin": this.planDetail.origin
                    });

                    this.report.disable();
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

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;

        if (data.id.toString() === '') {
            // Tạo mới
            try {
                const reqObjectData = {
                    "name": data.name,
                    "report": data.report,
                    "year": data.year.toString(),
                    "origin": data.report == '1' ? data.origin.toString() : ''
                }

                this.isLoading = true;
                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.planId = result.data.id;
                        this.toast.success(this.translate.instant("create-success"));
                        this.routerService.navigate(['indicators/planning/update', this.planId], { queryParams: {} });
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
            }
        } else {
            // Cập nhật
            try {
                this.isLoading = true;
                this.service.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.toast.success(this.translate.instant("update-success"));
                        this.routerService.navigate(['/indicators/planning'], {});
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

    loadNodes() {
        if (!this.planId) return;

        try {
            this.isLoading = true;

            this.targetService.getByPlanId(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let targets: TargetModelListTarget[] = result.data;

                    this.treeService = new TreeService();
                    this.treeService.expandAll = true;
                    targets.forEach(x => {
                        let treeNode = this.json2TreeNode(x);
                        let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
                        this.treeService.nodeArray.push(treeNodeItem);
                    });
                    this.treeService.buildTree();

                    this.treeNodes = this.treeService.treeNodes;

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
        }
    }

    openTargetModal() {
        this.targetCreateModal.isCreatePage = true;
        this.targetCreateModal.targetId = undefined;
        this.targetCreateModal.planId = this.planId;
        this.targetCreateModal.report = this.planDetail.report;

        this.targetCreateModal.resetForm();
        this.targetCreateModal.loadNodes();
        this.targetCreateModal.open();
    }

    closeTargetModal() {
        this.loadNodes();
    }

    targetEdit(id: string) {
        this.targetCreateModal.isCreatePage = false;
        this.targetCreateModal.targetId = id;
        this.targetCreateModal.planId = this.planId;
        this.targetCreateModal.report = this.planDetail.report;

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
                    this.loadNodes();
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
        try {
            const result = <ApiReturnModel>await this.targetService.getByPlanId($event).toPromise();
            if (result.code == 0) {
                let targets: TargetModel[] = result.data;

                let map: string[] = [];
                for (let i = 0; i < targets.length; ++i) {
                    const target = targets[i];
                    if (!target.parentId) {

                        const oldId = target.id;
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

        this.confirmPlanSelectModal.close();
        this.loadNodes();
    }
}
