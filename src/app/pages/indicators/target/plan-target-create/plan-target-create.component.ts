import { Component, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { PlanTargetModel } from '../../shared/models/plan-target.model';
import { PlanTargetService } from '../../shared/services/plan-target.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';

@Component({
	selector: 'app-plan-target-create',
	templateUrl: './plan-target-create.component.html',
	styleUrls: ['./plan-target-create.component.scss']
})
export class PlanTargetCreateComponent implements OnInit {

	@ViewChild('modalPlanTarget') private modalContent: TemplateRef<PlanTargetCreateComponent>;
	private modalRef: NgbModalRef
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	isCreatePage: boolean;
	actionFormGroup: FormGroup;
	
	planTargetId: string;
	planTargetDetail: PlanTargetModel;
	reportId: string;

	treeNodes: TreeNode[] = [];
	treeService: TreeService;
	hideTree: boolean;
	selectedNode: TreeNode;
	planTargets: PlanTargetModel[] = [];

	constructor(private modalService: NgbModal
		, private planTargetService: PlanTargetService
		, public reportService: ReportService

		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.actionFormGroup = new FormGroup({
			id: new FormControl(''),
			name: new FormControl(''),
			description: new FormControl(''),
			parentId: new FormControl(''),
			parentText: new FormControl(''),
		});
	}
	
	resetView() {
		this.hideTree = true;
	}

	open() {
		this.modalRef = this.modalService.open(this.modalContent)
		this.modalRef.result.then()
	}

	close() {
		this.modalRef.close();
		this.passEntry.emit();
	}

	get parentId() {
		return this.actionFormGroup.get('parentId');
	}

	get parentText() {
		return this.actionFormGroup.get('parentText');
	}
	 
	async loadData() {
		try {
			const result = <ApiReturnModel>await this.planTargetService.getDetail(this.planTargetId).toPromise();
			if (result.code == 0) {
				this.planTargetDetail = result.data;

				this.actionFormGroup.setValue({
					"id": this.planTargetDetail.id,
					"name": this.planTargetDetail.name,
					"description": this.planTargetDetail.description,
					"parentId": this.planTargetDetail.parentId ? this.planTargetDetail.parentId : null,
					"parentText": this.planTargetDetail.parent ? this.planTargetDetail.parent.name : "",
				});
			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	submit() {
		try {
			const form = this.actionFormGroup.value;
			let data = form as PlanTargetModel;

			this.planTargetService.update(data).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("update-success"));
					this.close();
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
	
		
	json2TreeNode(jsonNode: any): TreeNode {
		let newNode: TreeNode = {
			leaf: jsonNode.childCount == 0,
			data: {
				id: jsonNode.id,
				name: jsonNode.name,
				description: '',
				valueUnitId: jsonNode.valueUnitId,
				amountUnitId: jsonNode.amountUnitId
			}
		}
		return newNode;
	}

	loadNodes() {
		try {
			this.planTargetService.search("", "", "", this.reportId, "").subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.planTargets = result.data;
					
					// Loại bỏ chính Target khỏi danh sách Cha-Con
					if(!this.isCreatePage) {
						let exitsTarget = this.planTargets.find(x => x.id == this.planTargetId);
						this.planTargets.splice(this.planTargets.indexOf(exitsTarget), 1);
					}

					this.treeService = new TreeService();
					this.treeService.showOrphan = false;
					this.treeService.expandAll = false;
					this.planTargets.forEach(x => {
						let treeNode = this.json2TreeNode(x);
						let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
						this.treeService.nodeArray.push(treeNodeItem);
					});
					this.treeService.buildTree();

					this.treeNodes = this.treeService.treeNodes;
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

	// Dropdown ParentText
	onNodeSelect(event) {
		this.actionFormGroup.patchValue({
			"parentId": event.node.data.id,
			"parentText": event.node.data.name
		});

		this.hideTree = true;
		this.selectedNode = null;
	}

	onNodeUnselect(event) {
		this.deleteNodeSelect();
	}

	deleteNodeSelect() {
		this.actionFormGroup.patchValue({
			"parentId": "",
			"parentText": ""
		});
		this.hideTree = true;
		this.selectedNode = null;
	}
}
