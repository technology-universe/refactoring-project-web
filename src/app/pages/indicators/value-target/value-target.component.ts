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

    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    module: string;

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

    @ViewChild('confirmCreateDataModal') creaetDataModal;
    title: string;
    subTitle: string;
    modalType: string;

    frozenheaderHeight: string;
	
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

		if (this.router.url.includes('/indicators/planning')) {
			this.module = 'planning';
		} else if (this.router.url.includes('/indicators/value-target')) {
			this.module = 'value-target';
		} else {
			this.module = 'report';
		}

        this.activatedRoute.queryParams.subscribe(params => {
            this.timeId = params['TimeId'];
        });

        if (this.timeId) { this.isCreatePage = false; } else { this.isCreatePage = true; }

        this.treeService = new TreeService();
        this.treeService.expandAll = true;
    }

    async ngOnInit(): Promise<void> {
        if (this.isCreatePage) {
            this.actionFormGroup = new FormGroup({
                id: new FormControl(''),
                name: new FormControl({ value: '', disabled: true }, [Validators.required]),
                timeId: new FormControl('', [Validators.required]),
                month: new FormControl('', [Validators.required]),
            });
        }
        else {
            this.actionFormGroup = new FormGroup({
                id: new FormControl(''),
                name: new FormControl({ value: '', disabled: true }, [Validators.required]),
                timeId: new FormControl({ value: '', disabled: true }, [Validators.required]),
                month: new FormControl({ value: '', disabled: true }, [Validators.required]),
            });
        }

        await this.loadTime();
        await this.loadUnit();
        await this.loadData();
        await this.createTarget();
        //await this.loadNodes();

        this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    }

    onChangeMonth() {
        // Tính TimeId
        if(this.isCreatePage) {
            for(let i = 0 ; i < this.times.length; ++i) {
                let timeModel = this.times[i];
                let curTime = new Date(timeModel.startDate);
                let curMonth = curTime.getMonth() + 1;
                if(timeModel.type == 1 && this.actionFormGroup.get('month').value == curMonth) {
                    this.actionFormGroup.patchValue ({
                        "timeId": timeModel.id
                    })
                }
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

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    async loadData() {
        try {
            const result = <ApiReturnModel>await this.planService.getDetail(this.planId).toPromise();
            if (result.code == 0) {
                this.planDetail = result.data;
                let curTimeId = this.isCreatePage ? (this.currentTimeId ? this.currentTimeId : this.times[0].id) : this.timeId;
                let curTimeModel = this.times.find(x => x.id == curTimeId);
                let curTime = new Date(curTimeModel.startDate);

                this.actionFormGroup.setValue({
                    "id": this.planDetail.id,
                    "name": this.planDetail.name,
                    "timeId": curTimeId,
                    "month": curTime.getMonth() + 1,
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

                if(this.planDetail.report.reportType == "1") {
                    this.scrollHeight = (window.innerHeight - 350).toString() + "px";
                } else if(this.planDetail.report.reportType == "2") {
                    this.scrollHeight = (window.innerHeight - 430).toString() + "px";
                } else {
                    this.scrollHeight = (window.innerHeight - 420).toString() + "px";
                }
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
        this.router.navigate(['indicators/' + this.module + '/time', this.planId], { queryParams: { } });
    }

    async saveData() {
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;

        if (this.timeId) {
            // Xóa ValueTarget cũ
            for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
                const vt = this.valueTargetListTargets[i];
                if(vt.valueTargetId) {
                    const resultDelete = <ApiReturnModel>await this.valueTargetService.delete(vt.valueTargetId).toPromise();
                }
            }
        } else {
            let resultCheck = <ApiReturnModel> await this.valueTargetService.getTimeList(this.planId).toPromise();
            if (resultCheck.code == 0) {
                let checker = resultCheck.data.find(x => x.id == this.actionFormGroup.value["timeId"]);
                if(checker) { throw new Error("Dữ liệu chỉ tiêu của tháng này đã tồn tại.") };
            } else { throw new Error(resultCheck.message); }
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
                "timeId": this.isCreatePage ? this.actionFormGroup.value["timeId"] : this.timeId,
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

                if(this.isCreatePage) {
                    this.toast.success(this.translate.instant("create-success"));
                } else {
                    this.toast.success(this.translate.instant("update-success"));
                }
                
                if(isRedirect) {
                    this.router.navigate(['/indicators/planning/time', this.planId], { queryParams: { Module: this.module } });
                } else {
                    this.router.navigated = false;
                    this.router.navigate(['indicators/planning/add-data', this.planId], { queryParams: { Module: this.module } });  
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

    createData() {
        this.title = "Tổng hợp dữ liệu năm";
        this.subTitle = "Bạn có chắc chắn muốn tạo dữ liệu bằng các tổng hợp các tháng trong năm? Dữ liệu đã nhập bên dưới sẽ được ghi đè.";
        this.modalType = "insert";
        this.creaetDataModal.open();
    }

    string2Number(src: string) {
        src = src.replace(",", "");
        src = src.replace(" ", "");
        //src = src.replace(".", ",");
        return Number(src);
    }

    number2String(src: number) {
        return src.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    fixNumber(src: number) {
        return Number(src.toFixed(10));
    }

    async submitCreateData($event) {
        this.creaetDataModal.close();

        let currentTimeModelId = this.isCreatePage ? this.actionFormGroup.value["timeId"] : this.timeId;
        let currentTimeModel = this.times.find(x => x.id == currentTimeModelId);

        const result1 = <ApiReturnModel>await this.valueTargetService.getTimeList(this.planId).toPromise();
        if (result1.code == 0) {
            let timeModelList: TimeModel[] = result1.data;
            let valueTargetByTimeList = [];
            for (let i = 0; i < timeModelList.length; ++i) {
                if(currentTimeModel.type == 2) {
                    // Chỉ lấy 6 tháng đầu năm
                    let startDate = new Date(timeModelList[i].startDate);
                    if(startDate.getMonth() > 6) {
                        continue;
                    }
                }

                if(timeModelList[i].type == 1) {
                    const result2 = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, timeModelList[i].id).toPromise();
                    if(result2.code == 0) {
                        let valueTarget: ValueTargetModel[] = result2.data;
                        valueTargetByTimeList.push(valueTarget);
                    }
                }
            }

            if(valueTargetByTimeList.length > 0) {
                this.valueTargetListTargets.forEach(valueTargetListTarget => {
                    let amount: number = 0
                    , value: number = 0
                    , compare1: number = 0
                    , compare1Amount: number = 0
                    , compare2: number = 0
                    , compare2Amount: number = 0
                    , compare3: number = 0
                    , compare3Amount: number = 0
                    , data1Amount: number = 0
                    , data1Value: number = 0
                    , data2Amount: number = 0
                    , data2Value: number = 0
                    , data3Amount: number = 0
                    , data3Value: number = 0
                    , data4Amount: number = 0
                    , data4Value: number = 0
                    , data5Amount: number = 0
                    , data5Value: number = 0;

                    for(let i = 0; i < valueTargetByTimeList.length; ++i) {
                        const vlList = valueTargetByTimeList[i];
                        const vl = vlList.find(x => x.id == valueTargetListTarget.id);

                        amount = this.fixNumber(amount + (vl.amount ? this.string2Number(vl.amount) : 0));
                        value = this.fixNumber(value + (vl.value ? this.string2Number(vl.value) : 0));
                        compare1 = this.fixNumber(compare1 + (vl.compare1 ? this.string2Number(vl.compare1) : 0));
                        compare1Amount = this.fixNumber(compare1Amount + (vl.compare1Amount ? this.string2Number(vl.compare1Amount) : 0));
                        compare2 = this.fixNumber(compare2 + (vl.compare2 ? this.string2Number(vl.compare2): 0));
                        compare2Amount = this.fixNumber(compare2Amount + (vl.compare2Amount ? this.string2Number(vl.compare2Amount) : 0));
                        compare3 = this.fixNumber(compare3 + (vl.compare3 ? this.string2Number(vl.compare3) : 0));
                        compare3Amount = this.fixNumber(compare3Amount + (vl.compare3Amoun ? this.string2Number(vl.compare3Amount) : 0));
                        data1Value = this.fixNumber(data1Value + (vl.data1Value ? this.string2Number(vl.data1Value) : 0));
                        data1Amount = this.fixNumber(data1Amount + (vl.data1Amount ? this.string2Number(vl.data1Amount) : 0));
                        data2Value = this.fixNumber(data2Value + (vl.data2Value ? this.string2Number(vl.data2Value) : 0));
                        data2Amount = this.fixNumber(data2Amount + (vl.data2Amount ? this.string2Number(vl.data2Amount) : 0));
                        data3Value = this.fixNumber(data3Value + (vl.data3Value ? this.string2Number(vl.data3Value) : 0));
                        data3Amount = this.fixNumber(data3Amount + (vl.data3Amount ? this.string2Number(vl.data3Amount) : 0));
                        data4Value = this.fixNumber(data4Value + (vl.data4Value ? this.string2Number(vl.data4Value) : 0));
                        data4Amount = this.fixNumber(data4Amount + (vl.data4Amount ? this.string2Number(vl.data4Amount) : 0));
                        data5Value = this.fixNumber(data5Value + (vl.data5Value ? this.string2Number(vl.data5Value) : 0));
                        data5Amount = this.fixNumber(data5Amount + (vl.data5Amount ? this.string2Number(vl.data5Amount) : 0));
                    }

                    valueTargetListTarget.amount = amount ? this.number2String(amount): "";
                    valueTargetListTarget.value = value ? this.number2String(value): "";
                    //valueTargetListTarget.compare1 = compare1 ? this.number2String(compare1) : "";
                    //valueTargetListTarget.compare1Amount = this.number2String(compare1Amount);
                    //valueTargetListTarget.compare2 = compare2 ? this.number2String(compare2) : "";
                    //valueTargetListTarget.compare2Amount = compare2Amount ? this.number2String(compare2Amount): "";
                    //valueTargetListTarget.compare3 = compare3 ? this.number2String(compare3): "";
                    //valueTargetListTarget.compare3Amount = compare3Amount ? this.number2String(compare3Amount): "";
                    valueTargetListTarget.data1Value = data1Value ? this.number2String(data1Value): "";
                    valueTargetListTarget.data1Amount = data1Amount ? this.number2String(data1Amount): "";
                    valueTargetListTarget.data2Value = data2Value ? this.number2String(data2Value): "";
                    valueTargetListTarget.data2Amount = data2Amount ? this.number2String(data2Amount): "";
                    valueTargetListTarget.data3Value = data3Value ? this.number2String(data3Value): "";
                    valueTargetListTarget.data3Amount = data3Amount ? this.number2String(data3Amount): "";
                    valueTargetListTarget.data4Value = data4Value ? this.number2String(data4Value): "";
                    valueTargetListTarget.data4Amount = data4Amount ? this.number2String(data4Amount): "";
                    valueTargetListTarget.data5Value = data5Value ? this.number2String(data5Value): "";
                    valueTargetListTarget.data5Amount = data5Amount ? this.number2String(data5Amount): "";
                });

                for (let i = 0; i < this.valueTargetListTargets.length; ++i) {
                    const node = this.valueTargetListTargets[i];
                    
                    this.actionFormGroup.controls["valueTarget-amount-" + node.id].setValue(node.amount);
                    this.actionFormGroup.controls["valueTarget-value-" + node.id].setValue(node.value);

                    this.actionFormGroup.controls["valueTarget-compare1-" + node.id].setValue(node.compare1);
                    this.actionFormGroup.controls["valueTarget-compare1Amount-" + node.id].setValue(node.compare1Amount);
                    this.actionFormGroup.controls["valueTarget-compare2-" + node.id].setValue(node.compare2);
                    this.actionFormGroup.controls["valueTarget-compare2Amount-" + node.id].setValue(node.compare2Amount);
                    this.actionFormGroup.controls["valueTarget-compare3-" + node.id].setValue(node.compare3);
                    this.actionFormGroup.controls["valueTarget-compare3Amount-" + node.id].setValue(node.compare3Amount);
                    this.actionFormGroup.controls["valueTarget-data1Value-" + node.id].setValue(node.data1Value);
                    this.actionFormGroup.controls["valueTarget-data1Amount-" + node.id].setValue(node.data1Amount);
                    this.actionFormGroup.controls["valueTarget-data2Value-" + node.id].setValue(node.data2Value);
                    this.actionFormGroup.controls["valueTarget-data2Amount-" + node.id].setValue(node.data2Amount);
                    this.actionFormGroup.controls["valueTarget-data3Value-" + node.id].setValue(node.data3Value);
                    this.actionFormGroup.controls["valueTarget-data3Amount-" + node.id].setValue(node.data3Amount);
                    this.actionFormGroup.controls["valueTarget-data4Value-" + node.id].setValue(node.data4Value);
                    this.actionFormGroup.controls["valueTarget-data4Amount-" + node.id].setValue(node.data4Amount);
                    this.actionFormGroup.controls["valueTarget-data5Value-" + node.id].setValue(node.data5Value);
                    this.actionFormGroup.controls["valueTarget-data5Amount-" + node.id].setValue(node.data5Amount);
                }
            }
        } else {
            this.toast.error(result1.message);
        }

    }

    createMonthData() {
        
    }
}