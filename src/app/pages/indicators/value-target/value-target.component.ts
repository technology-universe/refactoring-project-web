import { Component, OnInit, ViewChild } from '@angular/core';
import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TimeModel } from '../shared/models/time.model';
import { TimeService } from '../shared/services/time.service';
import { ValueTargetModel } from '../shared/models/value-target.model';
import { ValueTargetListTargetModel } from '../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../shared/services/value-target.service';
import { UnitModel } from '../../category/shared/models/unit.model';
import { UnitService } from '../../category/shared/services/unit.service';
import { PlanForecastModel } from '../shared/models/plan-forecast.model';
import { PlanForecastService } from '../shared/services/plan-forecast.service';

import { TargetModel } from '../shared/models/target.model';
import { TargetService } from '../shared/services/target.service';
import { PlanTargetModel } from '../shared/models/plan-target.model';
import { PlanTargetService } from '../shared/services/plan-target.service';

@Component({
	selector: 'app-value-target',
	templateUrl: './value-target.component.html',
	styleUrls: ['./value-target.component.scss']
})
export class ValueTargetComponent implements OnInit {

    planId: string;
    planDetail: PlanModel;
    timeId: string;
    planForecastId: string;

    actionFormGroup: FormGroup;

    treeNodes: TreeNode[] = [];
    treeService: TreeService;

    times: TimeModel[] = [];
    currentTimeId: string;

    valueTargetListTargets: ValueTargetListTargetModel[];

    units: UnitModel[] = [];

    valueUnitName: string = "";
    amountUnitName: string = "";

    isLoading: boolean;
    scrollHeight: string;
    isCreateData: boolean = false;

    constructor(public planService: PlanService, public toast: ToastrService
        , private valueTargetService: ValueTargetService
        , private unitService: UnitService
        , private planForecastService: PlanForecastService
        
        , private targetService: TargetService
        , private planTargetService: PlanTargetService

        , private router: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , public timeService: TimeService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        });

        this.treeService = new TreeService();
        this.treeService.expandAll = true;
    }

    async ngOnInit(): Promise<void> {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl({ value: '', disabled: true }, [Validators.required]),
            year: new FormControl('', [Validators.required]),
            month: new FormControl('', [Validators.required])
        });

        await this.loadTime();
        await this.loadUnit();
        await this.loadData();
        
        this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    }

    async loadButton() {
        for(let i = 0 ; i < this.times.length; ++i) {
            let timeModel = this.times[i];
            let curTime = new Date(timeModel.startDate);
            let curMonth = curTime.getMonth() + 1;
            let curYear = curTime.getFullYear();
            //let curYear = this.planDetail.year;
            if(timeModel.type == 1 && this.actionFormGroup.get('month').value == curMonth && this.actionFormGroup.get('year').value == curYear) {
                this.timeId = timeModel.id;
                this.actionFormGroup.get('year').disable();
                this.actionFormGroup.get('month').disable();
                await this.createTarget();
            }
        }       
    }

    async createTarget() {
        try{
            const result = <ApiReturnModel>await this.targetService.search("","","","",this.planId).toPromise();
            if (result.code == 0) {
                if(result.data.length == 0) {
                    const result2 = <ApiReturnModel>await this.planTargetService.search("","","", this.planDetail.reportId).toPromise();
                    let planTargets: PlanTargetModel[] = result2.data;

                    let map: string[] = [];
                    // Tạo cấp 1 làm gốc
                    for (let i = 0; i < planTargets.length; ++i) {
                        const planTarget = planTargets[i];
                        if (!planTarget.parentId) {
                            planTarget.report  =  undefined;
                            let reqObjectData: TargetModel = <TargetModel><unknown>planTarget;
                            
                            const oldId = planTarget.id;
                            reqObjectData.id = undefined;
                            reqObjectData.planId = this.planId;
                            reqObjectData.planTargetId = oldId;

                            const result2 = <ApiReturnModel>await this.targetService.create(reqObjectData).toPromise();
                            if (result2.code == 0) {
                                map[oldId] = result2.data.id;
                            }
                        }
                    }

                    // Tạp cấp 2
                    for (let i = 0; i < planTargets.length; ++i) {
                        const planTarget = planTargets[i];
                        if (planTarget.parentId) {
                            planTarget.report  =  undefined;
                            let reqObjectData: TargetModel = <TargetModel><unknown>planTarget;

                            const oldId = planTarget.id;
                            reqObjectData.id = undefined;
                            reqObjectData.planId = this.planId;
                            reqObjectData.planTargetId = oldId;
                            reqObjectData.parentId = map[planTarget.parentId];

                            const result2 = <ApiReturnModel>await this.targetService.create(reqObjectData).toPromise();
                            if (result2.code == 0) {
                                map[oldId] = result2.data.id;
                            }
                        }
                    }
                }

                this.loadNodes();
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    createFormGroup() {
        let year = this.year.value;
        let month = this.month.value;

        this.actionFormGroup = new FormGroup({
            id: new FormControl(this.planDetail.id),
            name: new FormControl({ value: this.planDetail.name, disabled: true }, [Validators.required]),
            year: new FormControl(year, [Validators.required]),
            month: new FormControl(month, [Validators.required])
        });

        for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
            const node = this.valueTargetListTargets[i];

            this.actionFormGroup.addControl("valueTarget-valueUnitId-" + node.id, new FormControl(node.valueUnitId));
            this.actionFormGroup.addControl("valueTarget-valueUnitName-" + node.id, new FormControl(node.valueUnitName));
            this.actionFormGroup.addControl("valueTarget-amountUnitId-" + node.id, new FormControl(node.amountUnitId));
            this.actionFormGroup.addControl("valueTarget-amountUnitName-" + node.id, new FormControl(node.amountUnitName));

            this.actionFormGroup.addControl("valueTarget-amount-" + node.id, new FormControl(node.amount));
            this.actionFormGroup.addControl("valueTarget-value-" + node.id, new FormControl(node.value));
            this.actionFormGroup.addControl("valueTarget-compare1-" + node.id, new FormControl(node.compare1));
            this.actionFormGroup.addControl("valueTarget-compare1Amount-" + node.id, new FormControl(node.compare1Amount));
            this.actionFormGroup.addControl("valueTarget-compare2-" + node.id, new FormControl(node.compare2));
            this.actionFormGroup.addControl("valueTarget-compare2Amount-" + node.id, new FormControl(node.compare2Amount));
            this.actionFormGroup.addControl("valueTarget-compare3-" + node.id, new FormControl(node.compare3));
            this.actionFormGroup.addControl("valueTarget-compare3Amount-" + node.id, new FormControl(node.compare3Amount));
            this.actionFormGroup.addControl("valueTarget-data1Value-" + node.id, new FormControl(node.data1Value));
            this.actionFormGroup.addControl("valueTarget-data1Amount-" + node.id, new FormControl(node.data1Amount));
            this.actionFormGroup.addControl("valueTarget-data2Value-" + node.id, new FormControl(node.data2Value));
            this.actionFormGroup.addControl("valueTarget-data2Amount-" + node.id, new FormControl(node.data2Amount));
            this.actionFormGroup.addControl("valueTarget-data3Value-" + node.id, new FormControl(node.data3Value));
            this.actionFormGroup.addControl("valueTarget-data3Amount-" + node.id, new FormControl(node.data3Amount));
            this.actionFormGroup.addControl("valueTarget-data4Value-" + node.id, new FormControl(node.data4Value));
            this.actionFormGroup.addControl("valueTarget-data4Amount-" + node.id, new FormControl(node.data4Amount));
            this.actionFormGroup.addControl("valueTarget-data5Value-" + node.id, new FormControl(node.data5Value));
            this.actionFormGroup.addControl("valueTarget-data5Amount-" + node.id, new FormControl(node.data5Amount));
        }

        if(this.valueTargetListTargets.length > 0) {
            this.valueUnitName = (this.valueTargetListTargets[0].valueUnitName ? "(" + this.valueTargetListTargets[0].valueUnitName + ")" : "");
            this.amountUnitName = (this.valueTargetListTargets[0].amountUnitName ? "(" + this.valueTargetListTargets[0].amountUnitName + ")" : "") ;
        }
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

    get year() {
        return this.actionFormGroup.get('year');
    }

    get month() {
        return this.actionFormGroup.get('month');
    }

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    async loadData() {
        try {
            const result = <ApiReturnModel>await this.planService.getDetail(this.planId).toPromise();
            if (result.code == 0) {
                this.planDetail = result.data;
                let curTime = new Date();
               
                this.actionFormGroup.setValue({
                    "id": this.planDetail.id,
                    "name": this.planDetail.name,
                    "month": curTime.getMonth() + 1,
                    "year": curTime.getFullYear()
                });
                this.planDetail = result.data;

                // PlanForecast
                const result2 = <ApiReturnModel>await this.planForecastService.search("", "" , "", this.planId).toPromise();
                if(result2.code == 0) {
                    let planForecastModels: PlanForecastModel[] = result2.data;
                    if(planForecastModels.length > 0) {
                        this.planForecastId = planForecastModels[planForecastModels.length - 1].id;
                    }
                }

                this.scrollHeight = (window.innerHeight - 350).toString() + "px";
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    async loadTime() {
        try {
            const result = <ApiReturnModel>await this.timeService.getList().toPromise();
            if (result.code == 0) {
                this.times = result.data.filter(x => x.show == "1");

                let date = new Date();
                let firstDay = (new Date(date.getFullYear(), date.getMonth(), 1)).getTime();
                const t = this.times.find(x => (new Date(x.startDate)).getTime() == firstDay);
                this.currentTimeId = t ? t.id : null;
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
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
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
                amountUnitId: jsonNode.amountUnitId,
                amountUnitName: jsonNode.amountUnitName,
                
                amount: jsonNode.amount,
                value: jsonNode.value,
                compare1: jsonNode.compare1,
                compare1Amount: jsonNode.compare1Amount,
                compare2: jsonNode.compare2,
                compare2Amount: jsonNode.compare2Amount,
                compare3: jsonNode.compare3,
                compare3Amount: jsonNode.compare3Amount,
                data1Value: jsonNode.data1Value,
                data1Amount: jsonNode.data1Amount,
                data2Value: jsonNode.data2Value,
                data2Amount: jsonNode.data2Amount,
                data3Value: jsonNode.data3Value,
                data3Amount: jsonNode.data3Amount,
                data4Value: jsonNode.data4Value,
                data4Amount: jsonNode.data4Amount,
                data5Value: jsonNode.data5Value,
                data5Amount: jsonNode.data5Amount,
            }
        }
        return newNode;
    }

    async loadNodes() {
        try {
            this.isLoading = true;

            const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, this.timeId == undefined ? '0' : this.timeId).toPromise();
            if (result.code == 0) {
                this.valueTargetListTargets = result.data;
                
                this.treeNodes = [];
                this.treeService = new TreeService();
                this.treeService.expandAll = true;
                this.createFormGroup();

                for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
                    const valueTargetListTarget = this.valueTargetListTargets[i];
                    let treeNode = this.json2TreeNode(valueTargetListTarget);
                    let treeNodeItem = new TreeNodeItem(valueTargetListTarget.id, valueTargetListTarget.parentId, treeNode);
                    this.treeService.nodeArray.push(treeNodeItem);
                }

                this.treeService.buildTree();
                this.treeNodes = this.treeService.treeNodes;
            } else {
                this.toast.error(result.message);
            }

            this.isLoading = false;
        } catch (error) {
            this.toast.error(error.statusText);
            this.isLoading = false;
        }
    }

    back() {
        this.router.navigate(['indicators/planning-forecast'], { queryParams: { } });
    }

    async saveData() {
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;

        // Xóa ValueTarget cũ
        for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
            const vt = this.valueTargetListTargets[i];
            if(vt.valueTargetId) {
                const resultDelete = <ApiReturnModel>await this.valueTargetService.delete(vt.valueTargetId).toPromise();
            }
        }

        for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
            const valueTarget = this.valueTargetListTargets[i];

            let amountUnitId = form["valueTarget-amountUnitId-" + valueTarget.id];
            let valueUnitId = form["valueTarget-valueUnitId-" + valueTarget.id];

            let amount = form["valueTarget-amount-" + valueTarget.id];
            let value = form["valueTarget-value-" + valueTarget.id];
            let compare1 = form["valueTarget-compare1-" + valueTarget.id];
            let compare1Amount = form["valueTarget-compare1Amount-" + valueTarget.id];
            let compare2 = form["valueTarget-compare2-" + valueTarget.id];
            let compare2Amount = form["valueTarget-compare2Amount-" + valueTarget.id];
            let compare3 = form["valueTarget-compare3-" + valueTarget.id];
            let compare3Amount = form["valueTarget-compare3Amount-" + valueTarget.id];
            let data1Value = form["valueTarget-data1Value-" + valueTarget.id];
            let data1Amount = form["valueTarget-data1Amount-" + valueTarget.id];
            let data2Value = form["valueTarget-data2Value-" + valueTarget.id];
            let data2Amount = form["valueTarget-data2Amount-" + valueTarget.id];
            let data3Value = form["valueTarget-data3Value-" + valueTarget.id];
            let data3Amount = form["valueTarget-data3Amount-" + valueTarget.id];
            let data4Value = form["valueTarget-data4Value-" + valueTarget.id];
            let data4Amount = form["valueTarget-data4Amount-" + valueTarget.id];
            let data5Value = form["valueTarget-data5Value-" + valueTarget.id];
            let data5Amount = form["valueTarget-data5Amount-" + valueTarget.id];

            const reqObjectData = {
                "planId": this.planDetail.id,
                "targetId": valueTarget.id,
                "timeId": this.timeId,
                "planForecastId": this.planForecastId,

                "amountUnitId": amountUnitId,
                "valueUnitId": valueUnitId,

                "amount": amount,
                "value": value,
                "compare1": compare1,
                "compare1Amount": compare1Amount,
                "compare2": compare2,
                "compare2Amount": compare2Amount,
                "compare3": compare3,
                "compare3Amount": compare3Amount,
                "data1Value": data1Value,
                "data1Amount": data1Amount,
                "data2Value": data2Value,
                "data2Amount": data2Amount,
                "data3Value": data3Value,
                "data3Amount": data3Amount,
                "data4Value": data4Value,
                "data4Amount": data4Amount,
                "data5Value": data5Value,
                "data5Amount": data5Amount,
            }

            const result = <ApiReturnModel>await this.valueTargetService.create(reqObjectData).toPromise();
            if (result.code == 0) {

            } else {
                throw new Error(result.message);
            }
        }
    }

    async submit(isRedirect: boolean) {
        try{
            this.isLoading = true;
            if(this.valueTargetListTargets.length == 0) {
                this.toast.error("Chưa khởi tạo chỉ tiêu.");
            } else {
                await this.saveData();

                this.toast.success(this.translate.instant("update-success"));
                
                if(isRedirect) {
                    this.router.navigate(['/indicators/planning-forecast'], { queryParams: { } });
                } else {
                    this.router.navigated = false;
                    this.router.navigate(['indicators/add-data', this.planId], { queryParams: { } });  
                }                
            }
            this.isLoading = false;
        } catch (error) {
            this.toast.error(error);
            this.isLoading = false;
        }    
    }

    async onTimeIdChange(id: string) {
        this.isCreateData = true;

        let selTime = this.times.find(x => x.id == id);
        if(selTime && (selTime.type == 2 || selTime.type == 3)) {
            this.isCreateData = true;
        } else {
            this.isCreateData = false;
        }
    }
}