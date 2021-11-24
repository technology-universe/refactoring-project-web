import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';
import { PlanTargetCreateComponent } from './plan-target-create/plan-target-create.component';

import { PlanTargetModel } from '../shared/models/plan-target.model';
import { PlanTargetService } from '../shared/services/plan-target.service';
import { TargetModel } from '../shared/models/target.model';
import { TargetService } from '../shared/services/target.service';
import { ReportModel } from '../shared/models/report.model';
import { ReportService } from '../shared/services/report.service';

@Component({
	selector: 'app-target',
	templateUrl: './target.component.html',
	styleUrls: ['./target.component.scss']
})
export class TargetComponent implements OnInit {
	targets: TargetModel[] = [];
	planTargets: PlanTargetModel[] = [];

	page: number = 1;
	pageSize: number = 10;

	searchKey: string = "";
	sortBy: string = '';
	sortOrder: string = '';

	loading: boolean;
	
	reportId: string;
	reports: ReportModel[] = [];

	treeNodePlanTargets: TreeNode[] = [];
	treeNodeTargets: TreeNode[] = [];
    treeServicePlanTarget: TreeService;
	treeServiceTarget: TreeService;

	@ViewChild('confirmPlanTargetDeleteModal') confirmPlanTargetDeleteModal;
	@ViewChild('confirmTargetDeleteModal') confirmTargetDeleteModal;
	title: string;
	subTitle: string;
	modalType: string;

	@ViewChild(PlanTargetCreateComponent) private planTargetCreateComponent: PlanTargetCreateComponent

	active: string;
	isLoading: boolean;

	constructor(private planTargetService: PlanTargetService
		, private targetService: TargetService
		, private reportService: ReportService

		, private router: Router		
		, public toast: ToastrService
		, private routerService: Router
		, public translate: TranslateService) {	
			this.treeServicePlanTarget = new TreeService();
			this.treeServicePlanTarget.expandAll = true;
			this.treeServiceTarget = new TreeService();
			this.treeServiceTarget.expandAll = true;
	}

	async ngOnInit() {
		await this.loadReport();
		//await this.loadPlanTarget();
		//this.loadTargets();
	}

	ngAfterViewInit() {
		this.planTargetCreateComponent.passEntry.subscribe(() => {
			this.closePlanTarget();
		})
	}

	changeTab($event) {
		this.active = $event.nextId;
	}

	search($event) {
		this.page = 1
		this.searchKey = $event['search_string']
	}

	onReportIdChange(id: string) {
		this.reportId = id;
		this.loadPlanTarget();
	}

	async loadReport() {
		try {
			const result = <ApiReturnModel>await this.reportService.getList().toPromise();
            if (result.code == 0) {
				this.reports = result.data;
				this.reportId = this.reports[0].reportId;

				this.loadPlanTarget();
            } else {
                this.toast.error(result.message);
            }
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	json2TreeNode(jsonNode: any): TreeNode {
		let newNode: TreeNode = {
			leaf: jsonNode.childCount == 0,
			data: {
				id: jsonNode.id,
				name: jsonNode.name,
				description: jsonNode.description,
				show: jsonNode.show,
			}
		}
		return newNode;
	}

	loadTargets() {
		this.loading = true;

		try {
			this.targetService.search("", "", "", "", "").subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					let treeNodes: TreeNode[] = [];
					let targets: TargetComponent[] = result.data;

					for (let target of targets) {
						treeNodes.push(this.json2TreeNode(target));
					}

					//this.trees = treeNodes
					//this.treeNodes = this.trees.slice(this.page - 1, this.page * this.pageSize)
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

	json2TreeNodePlanTarget(jsonNode: any): TreeNode {
        let newNode: TreeNode = {
            leaf: jsonNode.childCount == 0,
            data: {
                id: jsonNode.id,
                name: jsonNode.name,
                description: jsonNode.description,
				parentId: jsonNode.parentId,
				createdAt: jsonNode.createdAt
            }
        }
        return newNode;
	}

	async loadPlanTarget() {
        try {           
			const result = <ApiReturnModel>await this.planTargetService.search("", "", "", (!this.reportId || this.reportId == "0" ? "" : this.reportId), "").toPromise();
            if (result.code == 0) {
				this.planTargets = result.data;

				this.treeServicePlanTarget = new TreeService();
				this.treeServicePlanTarget.expandAll = true;
				this.planTargets.forEach(x => {
					let treeNode = this.json2TreeNodePlanTarget(x);
					let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
					this.treeServicePlanTarget.nodeArray.push(treeNodeItem);
				});
				this.treeServicePlanTarget.buildTree();

				this.treeNodePlanTargets = this.treeServicePlanTarget.treeNodes;
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

	onPageChange() {
		//this.treeNodes = this.trees.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
	}

	onNodeExpand(event) {
		this.loading = true;
		const node = event.node;
		let ParentId = node.data.id;

		try {
			this.targetService.search("", "", "", ParentId, "").subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					node.children = [];
					let departments: TargetModel[] = result.data;

					for (let department of departments) {
						node.children.push(this.json2TreeNode(department));
					}

					//this.treeNodes = [...this.treeNodes];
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

	closePlanTarget() {
		this.loadPlanTarget();
	}

	editPlanTarget(id: string) {
		this.planTargetCreateComponent.isCreatePage = false;
		this.planTargetCreateComponent.planTargetId = id;
		this.planTargetCreateComponent.reportId = this.reportId;

		this.planTargetCreateComponent.loadNodes();
		this.planTargetCreateComponent.loadData();		
		this.planTargetCreateComponent.open();
	}

	deletePlanTarget(id: string) {
		this.title = "indicator-target-confirmdelete_title";
		this.subTitle = "indicator-target-confirmdelete_subtitle";
		this.modalType = "delete";
		this.confirmPlanTargetDeleteModal.open(id);
	}

	submitDeletePlanTarget($event) {
		try {
            this.planTargetService.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));
                    this.loadPlanTarget();
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }

        this.confirmPlanTargetDeleteModal.close();
	}

	createTarget() {
		this.routerService.navigate(['indicators/target/create'], { queryParams: {} });
	}

	editTarget(id: string) {
		this.routerService.navigate(['indicators/target/update', id], { queryParams: {} });
	}

	deleteTarget(id: string) {
		this.title = "indicator-target-confirmdelete_title";
		this.subTitle = "indicator-target-confirmdelete_subtitle";
		this.modalType = "delete";
		this.confirmTargetDeleteModal.open(id);
	}

	submitDeleteTarget($event) {
		try {
			this.targetService.delete($event).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("delete-success"));

					this.loadTargets();
				} else {
					this.toast.error(result.message);
				}
			}, error => {
				this.toast.error(error.statusText);
			})
		} catch (error) {
			this.toast.error(error.statusText);
		}

		this.confirmTargetDeleteModal.close();
	}
}