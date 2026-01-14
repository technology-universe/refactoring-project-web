import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { TargetPlanningModel, TargetResultModel, ResultStatusModel, TargetResultResponse } from '../../shared/models/target-planning.model';
import { TargetPlanningService } from '../../shared/services/target-planning.service';
import { DiaryTargetPlanningModel } from '../../shared/models/diary-target-planning.mode';
import { DiaryTargetPlanningService } from '../../shared/services/diary-target-planning.service';
import { TargetPlanningCreateComponent } from '../../widgets/target-planning-create/target-planning-create.component';
import { DiaryTargetPlanningComponent } from '../../widgets/diary-target-planning/diary-target-planning.component';
import { TargetResultComponent} from '../../widgets/target-result/target-result.component';

@Component({
	selector: 'app-target-planning',
	templateUrl: './target-planning.component.html',
	styleUrls: ['./target-planning.component.scss']
})
export class TargetPlanningComponent implements OnInit {

	@ViewChild(TargetPlanningCreateComponent) private targetCreateModal: TargetPlanningCreateComponent;
	@ViewChild(DiaryTargetPlanningComponent) private diaryTargetModal: DiaryTargetPlanningComponent;
	@ViewChild(TargetResultComponent) private targetResultModal: TargetResultComponent; // THÊM MỚI
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	planId: string
	classCode: string

	isHidden: boolean = true;

	scrollHeight: string = "400px";
	targetTreeNodes: TreeNode[] = [];
	treeService: TreeService;
	targetResults: Map<string, any> = new Map(); // THÊM MỚI - Lưu trữ thông tin kết quả theo targetId
	// Model xác nhận xóa
	@ViewChild('confirmResultDeleteModal') deleteResultModal; // THÊM MỚI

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
		// THÊM MỚI - Subscribe để reload khi đóng modal kết quả
		if (this.targetResultModal) {
			this.targetResultModal.passEntry.subscribe(() => {
				this.loadNodes();
			});
		}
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
				targetPlanningResult: jsonNode.targetPlanningResult // THÊM MỚI - Thông tin kết quả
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
				this.toast.error(error.message);
			})
		} catch (error) {
			this.toast.error(error.message);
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
                if (result.code != 0) {
                    hasError = true;
                    this.toast.error(result.message);
                }
            }

			if(!hasError) {
                this.toast.success(this.translate.instant("delete-success"));
            }

			this.loadNodes();
		} catch (error) {
			this.toast.error(error.message);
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
	// ===== THÊM MỚI - Các method cho Kết quả =====
	// Kiểm tra target có kết quả chưa
	hasResult(targetId: string): boolean {
		const target = this.targetPlannings.find(x => x.id === targetId);
		return !!(target && target.targetPlanningResult);
	}

	// Lấy thông tin kết quả
	getResult(targetId: string): TargetResultModel | undefined {
		const target = this.targetPlannings.find(x => x.id === targetId);
		return target?.targetPlanningResult;
	}
	// Lấy thông tin tiêu chí
	getTarget(targetId: string): TargetPlanningModel | undefined {
		const target = this.targetPlannings.find(x => x.id === targetId);
		return target;
	}
	// Lấy tên trạng thái kết quả
	getResultStatusName(targetId: string): string {
		const result = this.getResult(targetId);
		return result?.resultStatus?.name || '';
	}

	// Lấy người đánh giá
	getResultEvaluator(targetId: string): string {
		const result = this.getResult(targetId);
		return result?.evaluator || 'N/A';
	}
	// Lấy ngày đánh giá
	getResultDate(targetId: string): string {
		const result = this.getResult(targetId);
		if (!result?.evaluatedAt) return 'N/A';
		
		// Format date từ YYYY-MM-DD sang DD/MM/YYYY
		try {
			const date = new Date(result.evaluatedAt);
			const day = String(date.getDate()).padStart(2, '0');
			const month = String(date.getMonth() + 1).padStart(2, '0');
			const year = date.getFullYear();
			return `${day}/${month}/${year}`;
		} catch (e) {
			return result.evaluatedAt;
		}
	}
	// Style cho badge kết quả
	getResultBadgeStyle(styleUI: string): any {
		if (styleUI) {
			try {
				const style = JSON.parse(styleUI);
				return {
					'color': style.textColor || '#fff',
					'background-color': style.backgroundColor,
					'padding': '6px 12px',
					'border-radius': '6px',
					'font-size': '13px',
					'font-weight': '600',
					'display': 'inline-flex',
					'align-items': 'center',
					'white-space': 'nowrap'
				};
			} catch (e) {
				return {};
			}
		}
		return {};
	}
	// Mở modal kết quả (tạo mới hoặc cập nhật)
	openResult(targetId: string) {
		const resultData = this.getResult(targetId);
		this.targetResultModal.targetId = targetId;
		this.targetResultModal.targetPlanning = this.getTarget(targetId);
		if (resultData) {
			// Có kết quả rồi -> Mở form cập nhật
			this.targetResultModal.isCreatePage = false;
			this.targetResultModal.resultId = resultData.id;
			this.targetResultModal.loadData();
		} else {
			// Chưa có kết quả -> Mở form tạo mới
			this.targetResultModal.isCreatePage = true;
			this.targetResultModal.resultId = undefined;
			this.targetResultModal.resetForm();
		}
		
		this.targetResultModal.open();
	}

	// Xóa kết quả
	deleteResult(targetId: string) {
		const resultData = this.getResult(targetId);
		
		if (!resultData) {
			this.toast.warning("Không tìm thấy kết quả để xóa");
			return;
		}

		this.title = "Xác nhận xóa kết quả";
		this.subTitle = "Bạn có chắc chắn muốn xóa kết quả này không?";
		this.modalType = "delete";
		this.deleteResultModal.open(resultData.id);
	}

	// Submit xóa kết quả
	async submitDeleteResult($event) {
		try {
			const result = <ApiReturnModel>await this.targetPlanningService.deleteTargetResult($event).toPromise();
			
			if (result.code == 0) {
				this.toast.success(this.translate.instant("delete-success"));
				this.loadNodes(); // Reload để cập nhật trạng thái
			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.message);
		}

		this.deleteResultModal.close();
	}
}
