import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';

import { TreeUlti } from '../../shared/utils/tree-ulti';
import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetModel } from '../../shared/models/value-target.model';
import { ValueTargetListTargetModel } from '../../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../../shared/services/value-target.service';


@Component({
    selector: 'app-create',
    templateUrl: './add-data.component.html',
    styleUrls: ['./add-data.component.scss']
})
export class AddDataComponent implements OnInit {

    planId: string;
    timeId: string;

    //activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    planDetail: PlanModel;

    loading: boolean;
    treeNodes: TreeNode[] = [];
    trees: TreeNode[] = []
    page: number = 1;
    pageSize: number = 10;

    times: TimeModel[] = [];

    valueTargetListTargets: ValueTargetListTargetModel[]

    constructor(public planService: PlanService, public toast: ToastrService
        , private valueTargetService: ValueTargetService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService
        , public timeService: TimeService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })
        this.activatedRoute.queryParams.subscribe(params => {
            this.timeId = params['timeId'];
        });

        if(this.timeId) { this.isCreatePage = false; } else { this.isCreatePage = true; }
    }

    ngOnInit(): void {      
        this.loadTime();
        this.loadData();
        this.loadNodes();

        if (this.isCreatePage) {
            this.actionFormGroup = new FormGroup({
                id: new FormControl(''),
                name: new FormControl({value: '', disabled: true}, [Validators.required]),
                timeId: new FormControl('', [Validators.required])
            });
        }
        else{
            this.actionFormGroup = new FormGroup({
                id: new FormControl(''),
                name: new FormControl({value: '', disabled: true}, [Validators.required]),
                timeId: new FormControl({value: '', disabled: true}, [Validators.required])
            });
        }
    }

    createFormGroup(){
        this.valueTargetListTargets.forEach(node => {
            this.actionFormGroup.addControl("valueTarget-amount-" + node.id, new FormControl(''));
            this.actionFormGroup.addControl("valueTarget-value-" + node.id, new FormControl(''));
        });
    }

    get id() {
        return this.actionFormGroup.get('id');
    }

    get name() {
        return this.actionFormGroup.get('name');
    }

/*     get timeId() {
        return this.actionFormGroup.get('timeId');
    } */

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    loadData() {
        try {
            this.planService.getDetail(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.planDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.planDetail.id,
                        "name": this.planDetail.name,
                        "timeId": this.isCreatePage ? this.times[0].id : this.timeId
                    });

                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    loadTime(){
        try {
            this.timeService.getList().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.times = result.data;
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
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
            }
        }
        return newNode;
    }

    loadNodes() {
        this.loading = true;
        try {
            this.valueTargetService.getTargetList(this.planId, '0').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let valueTargetSelModels: ValueTargetListTargetModel[] = result.data;
                    
                    this.valueTargetListTargets = [...valueTargetSelModels];
                    this.createFormGroup();

                    for (let target of valueTargetSelModels) {
                        if (target.parentId == undefined) {
                            let rootNode = this.json2TreeNode(target);
                            rootNode.expanded = true;
                            treeNodes.push(rootNode);
                        }
                    }

                    while (valueTargetSelModels.length > 0){
                        let cpTargets = [...valueTargetSelModels];
                        for (let target of cpTargets) {
                            treeNodes.forEach(node =>{
                                this.loadNodes_addChildren(node, target);
                                valueTargetSelModels.splice(valueTargetSelModels.indexOf(target), 1);
                            })
                        }
                    }

                    TreeUlti.checkChildrens(treeNodes);

                    this.treeNodes = [...treeNodes];
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })

        } catch (error) {
            this.toast.error(error.statusText);
        }
        this.loading = false;
    }
    loadNodes_addChildren(node: TreeNode, target: ValueTargetListTargetModel){
        if(node.data.id == target.parentId){
            if(node.children == undefined){
                node.children = [];
            }
            let treeNode: TreeNode = this.json2TreeNode(target);
            treeNode.expanded = true;
            node.children.push(treeNode);
        } else if(node.children != undefined){
            node.children.forEach(chilNode => {
                this.loadNodes_addChildren(chilNode, target);
            })
        }
    }


    back() {
        this.routerService.navigate(['indicators/planning/'], { queryParams: {} });
    }

    submit() {
        const form = this.actionFormGroup.value;
        let data = form as PlanModel;
        
        if (this.planId) {
            // Tạo mới
            try {

                this.valueTargetListTargets.forEach(valueTarget => {
                    let amount = form["valueTarget-amount-" + valueTarget.id];
                    let value = form["valueTarget-value-" + valueTarget.id];

                    if(amount && value){
                        const reqObjectData = {
                            "planId": this.planDetail.id,
                            "targetId": valueTarget.id,
                            "timeId": this.actionFormGroup.value["timeId"],
    
                            "amount": amount,
                            "value": value
                        }
                        
                        this.valueTargetService.create(reqObjectData).subscribe(rs => {
                            let result = rs as ApiReturnModel;
                            if (result.code == 0) {
                                this.toast.success(this.translate.instant("update-success"));
                                this.routerService.navigate(['/indicators/planning/time', this.planId], {});
                            } else {
                                this.toast.error(result.message);
                            }
                        }, error => {
                            this.toast.error(error.statusText);
                        })
                    }

                });
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.planService.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        //this.submit_DeletePlanTarget();
                        //this.submit_AddPlanTarget();
                        //this.toast.success(this.translate.instant("update-success"));
                        //this.routerService.navigate(['/indicators/planning'], {});
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }


    delete(id: string) {

    }
    edit(id: string) { }


    onNodeExpand(event) {

    }

    onPageChange() {

    }


}
