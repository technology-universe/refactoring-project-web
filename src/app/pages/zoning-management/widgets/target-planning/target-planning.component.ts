import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TargetPlanningModel } from '../../shared/models/target-planning.model';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { DiaryTargetPlanningModel } from '../../shared/models/diary-target-planning.mode';
import { DiaryTargetPlanningService } from '../../shared/services/diary-target-planning.service';
import { TargetPlanningCreateComponent } from '../../widgets/target-planning-create/target-planning-create.component';
import { DiaryTargetPlanningComponent } from '../../widgets/diary-target-planning/diary-target-planning.component';

@Component({
	selector: 'app-target-planning',
	templateUrl: './target-planning.component.html',
	styleUrls: ['./target-planning.component.scss']
})
export class TargetPlanningComponent implements OnInit {

	@ViewChild(TargetPlanningCreateComponent) private targetCreateModal: TargetPlanningCreateComponent;
	@ViewChild(DiaryTargetPlanningComponent) private diaryTargetModal: DiaryTargetPlanningComponent;
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	planId: string
	classCode: string

	isHidden: boolean = true;

	scrollHeight: string = "290px";
	targetTreeNodes: TreeNode[] = [];
	treeService: TreeService;

	// Model xác nhận xóa
	@ViewChild('confirmTargetDeleteModal') deleteModal;
	title: string;
	subTitle: string;
	modalType: string;

	targetPlannings: TargetPlanningModel[];

	listToDelete: TargetPlanningModel[] = [];

	constructor(private targetPlanningService: TargetPlanningService
		, private diaryTargetPlanningService : DiaryTargetPlanningService

		, private toast: ToastrService
		, private translate: TranslateService) {
	}

	ngOnInit(): void {

	}

	ngAfterViewInit() {
		this.targetCreateModal.passEntry.subscribe(() => {
			this.closeTargetModal();
		});
	}

	open(layerCode: string) {
		this.classCode = layerCode;
		this.isHidden = false;
		this.loadNodes();
	}

	back() {
		this.close();
	}

	close() {
		this.isHidden = true;
		this.passEntry.emit();
	}

	create() {
		this.openTargetModal();
	}

	// Chỉ tiêu
	json2TreeNode(jsonNode: any): TreeNode {
		let newNode: TreeNode = {
			key: jsonNode.id,
			label: jsonNode.name,

			leaf: jsonNode.childCount == 0,
			data: {
				id: jsonNode.id,
				code: jsonNode.code,
				name: jsonNode.name,
				description: jsonNode.description,
				note: jsonNode.note,

				parentId: jsonNode.parentId,
			}
		}
		return newNode;
	}

	loadNodes() {
		try {
			this.targetPlanningService.search("", "", "", this.planId, this.classCode).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.targetPlannings = result.data;

					this.treeService = new TreeService();
					this.treeService.expandAll = true;
					this.targetPlannings.forEach(x => {
						let treeNode = this.json2TreeNode(x);
						let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
						this.treeService.nodeArray.push(treeNodeItem);
					});
					this.treeService.buildTree();

					this.targetTreeNodes = this.treeService.treeNodes;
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

	openTargetModal() {
		this.targetCreateModal.isCreatePage = true;
		this.targetCreateModal.targetId = undefined;
		this.targetCreateModal.planningId = this.planId;
		this.targetCreateModal.classCode = this.classCode;

		this.targetCreateModal.resetForm();
		this.targetCreateModal.loadNodes();
		this.targetCreateModal.open();
	}

	closeTargetModal() {
		this.loadNodes();
	}

	async edit(id: string) {
		this.targetCreateModal.isCreatePage = false;
		this.targetCreateModal.targetId = id;
		this.targetCreateModal.planningId = this.planId;
		this.targetCreateModal.classCode = this.classCode;

		await this.targetCreateModal.loadData();
		await this.targetCreateModal.loadNodes();
		this.targetCreateModal.open();
	}

	delete(id: string) {
		this.title = "zoning-management-target-confirmdelete_title";
		this.subTitle = "zoning-management-target-confirmdelete_subtitle";
		this.modalType = "delete";
		this.deleteModal.open(id);
	}

	async submit($event) {
		try {
			// Tìm tất cả node con cần xóa
			this.listToDelete = [];
			this.listToDelete.push(this.targetPlannings.find(x => x.id == $event));
			this.submitDelete_search($event);

			// Kiễm tra xem có node con nào đã nhập dữ liệu hay không
			for (let i = 0; i < this.listToDelete.length; ++i) {
				const result = <ApiReturnModel>await this.diaryTargetPlanningService.search("","", "", this.listToDelete[i].id).toPromise();
				if (result.code == 0) {
					if(result.data.length > 0) {
						this.toast.error("Tiêu chí \"" + this.listToDelete[i].name + "\" đã nhập dữ liệu nhật ký. Không thể xóa.");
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
                const target: TargetPlanningModel = this.listToDelete[i];
                const result = <ApiReturnModel>await this.targetPlanningService.delete(target.id).toPromise();
                if (result.code == 0) {
                    
                } else {
                    hasError = true;
                    this.toast.error(result.message);
                }
            }

			if(!hasError) {
                this.toast.success(this.translate.instant("delete-success"));
            }

			this.loadNodes();
		} catch (error) {
			this.toast.error(error.statusText);
		}

		this.deleteModal.close();
	}

	submitDelete_search(targetid: string) {
        this.targetPlannings.forEach(x => {
            if(x.parentId == targetid) {
                this.listToDelete.push(x);
                this.submitDelete_search(x.id);
            }
        });
    }

	diary(id: string) {
		this.diaryTargetModal.targetId = id;
		this.diaryTargetModal.open();
	}

}
