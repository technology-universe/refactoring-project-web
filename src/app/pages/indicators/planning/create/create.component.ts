import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { TranslateService } from '@ngx-translate/core';

import { Tree, TreeModule } from 'primeng/tree';
import { TreeTableModule } from 'primeng/treetable';
import { TreeNode } from 'primeng/api';
import { NgbModal, ModalDismissReasons, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { PlanTargetModel } from '../../shared/models/plan-target.model';
import { PlanTargetService } from '../../shared/services/plan-target.service';
import { TargetCreateModalComponent } from '../target-create-modal/target-create-modal.component';
import { trim } from 'jquery';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    planId: string;
    activeUrl: string = "";
    isCreatePage: boolean;
    actionFormGroup: FormGroup;
    planDetail: PlanModel;

    loading: boolean;
    treeNodes: TreeNode[] = [];
    //trees: TreeNode[] = []
    //page: number = 1;
    //pageSize: number = 10;

    reports: ReportModel[] = [];
    selectedNode: TreeNode[] = [];

    @ViewChild('targetCreateModel1') private modalComponent: TargetCreateModalComponent

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    constructor(public service: PlanService
        , public reportService: ReportService
        , public targetService: TargetService
        , public planTargetService: PlanTargetService
        , private modalService: NgbModal

        , public toast: ToastrService
        , private routerService: Router
        , public activatedRoute: ActivatedRoute
        , public translate: TranslateService) {
        this.activatedRoute.params.subscribe(params => {
            this.planId = params.id;
        })
        this.routerService.events.subscribe((val) => {
            if (val instanceof NavigationEnd) {
                this.activeUrl = val.url;
                if (this.activeUrl.includes("/create")) this.isCreatePage = true;
                else this.isCreatePage = false;
            }
        })
    }

    ngOnInit(): void {
        this.reports = this.reportService.getList();

        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            name: new FormControl('', [Validators.required]),
            report: new FormControl('', [Validators.required])
        });
        this.checkUrl();
        if (!this.isCreatePage && this.planId) {
            this.loadData();
        } else {
            this.actionFormGroup.patchValue({
                "report": this.reports[0].id
            });
        }
        this.loadAllNodes();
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

    get actionFormGroupComtrol() {
        return this.actionFormGroup.controls;
    }

    checkUrl() {
        this.activeUrl = this.routerService.url;
        if (this.activeUrl.includes("/create")) this.isCreatePage = true;
        else this.isCreatePage = false;
    }

    loadData() {
        try {
            this.service.getDetail(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.planDetail = result.data;

                    this.actionFormGroup.setValue({
                        "id": this.planDetail.id,
                        "name": this.planDetail.name,
                        "report": this.planDetail.report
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
                    "report": data.report
                }

                this.service.create(reqObjectData).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.planId = result.data.id;
                        this.submit_AddPlanTarget();
                        this.toast.success(this.translate.instant("create-success"));
                        this.routerService.navigate(['/indicators/planning'], {});
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        } else {
            // Cập nhật
            try {
                this.service.update(data).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.submit_DeletePlanTarget();
                        this.submit_AddPlanTarget();
                        this.toast.success(this.translate.instant("update-success"));
                        this.routerService.navigate(['/indicators/planning'], {});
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
    submit_DeletePlanTarget() {
        try {
            this.planTargetService.getByPlanId(this.planId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let planTargets: PlanTargetModel[] = result.data;
                    planTargets.forEach(x => {
                        this.planTargetService.delete(x.id).subscribe(rs2 => {
                            let result2 = rs2 as ApiReturnModel;
                        });
                    })
                } else {
                    throw new Error(result.message);
                }
            }, error => {
                throw new Error(error.statusText);
            })
        } catch (error) {
            throw new Error(error.statusText);
        }
    }
    submit_AddPlanTarget() {
        for (let node of this.selectedNode) {
            let planTargetModel: PlanTargetModel = new PlanTargetModel();
            planTargetModel.planId = this.planId;
            planTargetModel.targetId = node.data.id;

            this.planTargetService.create(planTargetModel).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {

                } else {
                    throw new Error(result.message);
                }
            }, error => {
                throw new Error(error.statusText);
            })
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

    loadAllNodes() {
        this.loading = true;
        try {
            this.targetService.getList().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let targets: TargetModel[] = result.data;

                    for (let target of targets) {
                        if (target.parentId == undefined) {
                            let rootNode = this.json2TreeNode(target);
                            rootNode.expanded = true;
                            treeNodes.push(rootNode);
                        }
                    }

                    while (targets.length > 0){
                        let cpTargets = [...targets];
                        for (let target of cpTargets) {
                            treeNodes.forEach(node =>{
                                this.loadAllNodes_addChildren(node, target);
                                targets.splice(targets.indexOf(target), 1);
                            })
                        }
                    }

                    treeNodes.forEach(node =>{
                        this.loadAllNodes_checkChildren(node);
                    })

                    this.treeNodes = [...treeNodes];

                    // Load dữ liệu Plan Target
                    if (!this.isCreatePage && this.planId) {
                        let planTarget: PlanModel[] = [];
                        this.planTargetService.getByPlanId(this.planId).subscribe(rs2 => {
                            let result_PlanTarget = rs2 as ApiReturnModel;
                            if (result_PlanTarget.code == 0) {
                                let planTargets: PlanTargetModel[] = result_PlanTarget.data;

                                let keysToBeSelected = planTargets.map(x => x.targetId)

                                this.loadAllNodes_checkNode(this.treeNodes, keysToBeSelected);

                                this.treeNodes = [...this.treeNodes];
                            }
                        })
                    }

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
    loadAllNodes_checkNode(nodes: TreeNode[], str: string[]) {
        for (let i = 0; i < nodes.length; i++) {
            if (!nodes[i].leaf && nodes[i].children[0].leaf) {
                for (let j = 0; j < nodes[i].children.length; j++) {
                    if (str.includes(nodes[i].children[j].key)) {
                        if (!this.selectedNode.includes(nodes[i].children[j])) {
                            this.selectedNode.push(nodes[i].children[j]);
                        }
                    }
                }
            }
            if (nodes[i].leaf) {
                return;
            }
            this.loadAllNodes_checkNode(nodes[i].children, str);
            let count = nodes[i].children.length;
            let c = 0;
            for (let j = 0; j < nodes[i].children.length; j++) {
                if (this.selectedNode.includes(nodes[i].children[j])) {
                    c++;
                }
                if (nodes[i].children[j].partialSelected) nodes[i].partialSelected = true;
            }
            if (c == 0) { }
            else if (c == count) {
                nodes[i].partialSelected = false;
                if (!this.selectedNode.includes(nodes[i])) {
                    this.selectedNode.push(nodes[i]);
                }
            }
            else {
                nodes[i].partialSelected = true;
            }
        }
    }
    loadAllNodes_addChildren(node: TreeNode, target: TargetModel){
        if(node.data.id == target.parentId){
            if(node.children == undefined){
                node.children = [];
            }
            let treeNode: TreeNode = this.json2TreeNode(target);
            treeNode.expanded = true;
            node.children.push(treeNode);
        } else if(node.children != undefined){
            node.children.forEach(chilNode => {
                this.loadAllNodes_addChildren(chilNode, target);
            })
        }
    }
    loadAllNodes_checkChildren(node: TreeNode){
        if(node.children == undefined || node.children.length == 0){
            node.leaf = true;
            node.expanded = false;
        } else{
            node.leaf = false;
            node.expanded = true;
            node.children.forEach(chilNode => {
                this.loadAllNodes_checkChildren(chilNode);
            })
        }
    }


    loadNodes() {
        this.loading = true;

        try {
            this.targetService.getByParentId('0').subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let treeNodes: TreeNode[] = [];
                    let targets: TargetModel[] = result.data;

                    for (let target of targets) {
                        treeNodes.push(this.json2TreeNode(target));
                    }

                    this.treeNodes = treeNodes;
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

    onNodeExpand(event) {
        const node = event.node;

        try {
            this.targetService.getByParentId(node.data.id).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    node.children = [];
                    let targets: TargetModel[] = result.data;

                    for (let target of targets) {
                        node.children.push(this.json2TreeNode(target));
                    }

                    this.treeNodes = [...this.treeNodes];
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

    openModal() {
        this.modalComponent.isCreatePage = true;
        this.modalComponent.open();

        this.modalComponent.passEntry.subscribe(() => {
            this.closeModal();
        })
    }

    closeModal() {
        this.loadAllNodes();
    }

    targetEdit(id: string) {
        this.modalComponent.isCreatePage = false;
        this.modalComponent.targetId = id;
        
        this.modalComponent.loadData();
        this.modalComponent.loadNodes();

        this.modalComponent.open();

        this.modalComponent.passEntry.subscribe(() => {
            this.closeModal();
        })
    }

    targetDelete(id: string) {
        this.title = "indicator-plan-confirmdelete_title";
        this.subTitle = "indicator-plan-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submitTargetDelete($event) {
        try {
            this.targetService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));

                    //this.loadNodes();
                    this.loadAllNodes();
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

}
