import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { environment } from '@env/environment';
import { Constant } from '@app/core/constant/api-main/Constant';

import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { PlanningForecastModalComponent } from '../../planning-forecast-modal/planning-forecast-modal.component';

import { PlanModel } from '../../../shared/models/plan.model';
import { PlanService } from '../../../shared/services/plan.service';
import { TimeModel } from '../../../shared/models/time.model';
import { TimeService } from '../../../shared/services/time.service';
import { ValueTargetService } from '../../../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../../../shared/models/value-target-listtarget.model';

@Component({
	selector: 'app-report1',
	templateUrl: './report1.component.html',
	styleUrls: ['./report1.component.scss']
})
export class Report1Component implements OnInit {
	apiUrl = environment.MAIN_API_URL;
	folder = Constant.INDICATOR_ICON_DOWNLOAD.replace("{id}", "");

	@ViewChild('PlanningForecastModal') private planningForecastModal: PlanningForecastModalComponent

	planId: string;
	planDetail: PlanModel;

	timeId: string;
	timeDetail: TimeModel;
	times: TimeModel[] = [];
	currentValueModel: ValueTargetListTargetModel[];
	month: number;
	year: number;

	data: any[] = [];

	module: string;

	loading: boolean;
	treeNodes: TreeNode[] = [];
	treeService: TreeService;

	scrollHeight: string;

	cols: any[];

	constructor(private service: TimeService
		, private valueTargetService: ValueTargetService
		, private planService: PlanService
		, private timeService: TimeService

		, public toast: ToastrService
		, public translate: TranslateService
		, private router: Router
		, public activatedRoute: ActivatedRoute) {
		this.activatedRoute.queryParams.subscribe(params => {
			this.planId = params['PlanId'];
			this.timeId = params['TimeId'];
		});

		if (this.router.url.includes('/indicators/planning')) {
			this.module = 'planning';
		} else if (this.router.url.includes('/indicators/value-target')) {
			this.module = 'value-target';
		} else {
			this.module = 'report';
		}
	}

	ngOnInit(): void {
		this.loadData();
	}

	loadData() {
		this.loadData_plan();
		this.loadData_times();
	}

	loadData_plan() {
		this.planService.getDetail(this.planId).subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.planDetail = result.data;

				this.scrollHeight = (window.innerHeight - 250).toString() + "px";
			} else {
				this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})
	}

	async loadData_times() {
		try {
			const resultTime = <ApiReturnModel>await this.timeService.getDetail(this.timeId).toPromise();
			if (resultTime.code == 0) {
				this.timeDetail = resultTime.data;
				let t = new Date(this.timeDetail.startDate);
				this.month = t.getMonth() + 1;
				this.year = t.getFullYear();
			} else { this.toast.error(resultTime.message); }

			this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {

					// Chỉ lấy số liệu chỉ tiêu đến thời điểm được chọn
					for (let i = 0; i < result.data.length; ++i) {
						if (result.data[i].order > this.timeDetail.order) {
							continue;
						}
						this.times.push(result.data[i]);
					}

					this.loadData_report();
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

	async loadData_report() {
		try {
			for (let i = 0; i < this.times.length; ++i) {
				const time = this.times[i];
				const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, time.id).toPromise();
				if (result.code == 0) {
					let valueTargetListTargets: ValueTargetListTargetModel[];
					valueTargetListTargets = result.data;

					this.data.push(valueTargetListTargets);

					if (time.id == this.timeId) {
						this.currentValueModel = valueTargetListTargets;
					}

					this.getColumnsForTable();

				} else {
					this.toast.error(result.message);
				}
			}

			this.buildTree();
		} catch (error) {
			this.toast.error(error.message);
		}
	}

	buildTree() {
		this.treeService = new TreeService();
		this.treeService.expandAll = true;

		for (let i = 0; i < this.currentValueModel.length; ++i) {
			const x = this.currentValueModel[i];
			let treeNode = this.json2TreeNode(x);

			for (let t = 0; t < this.times.length; ++t) {
				treeNode.data[this.times[t].id] = this.data[t][i].value;
			}

			let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
			this.treeService.nodeArray.push(treeNodeItem);
		}

		this.treeService.buildTree();

		this.treeNodes = this.treeService.treeNodes;
	}

	json2TreeNode(jsonNode: any): TreeNode {
		let newNode: TreeNode = {
			key: jsonNode.id,
			label: jsonNode.name,

			leaf: jsonNode.childCount == 0,
			data: {
				id: jsonNode.id,
				name: jsonNode.name,
				description: jsonNode.description,
				iconId: jsonNode.iconId,
				iconPath: jsonNode.iconPath,

				value: jsonNode.value,

				compare1: jsonNode.compare1,
				compare2: jsonNode.compare2,
				compare3: jsonNode.compare3,
			}
		}
		return newNode;
	}

	exportExcel() {
		this.valueTargetService.exportReport(this.planId, this.timeId).subscribe(rs => {
			Basic.exportExcel(rs, "ValueTargetListTarget");
		}, error => {
			this.toast.error(error.message);
		})
	}

	exportExcelFull() {
		this.valueTargetService.exportReportFull(this.planId, this.timeId).subscribe(rs => {
			Basic.exportExcel(rs, "ValueTargetListTarget");
		}, error => {
			this.toast.error(error.message);
		})
	}

	back() {
		this.router.navigate(['indicators/' + this.module + '/time', this.planId], { queryParams: { year: this.year } });
	}

	openForecastModal() {
		this.planningForecastModal.planId = this.planId;

		this.planningForecastModal.loadData();
		this.planningForecastModal.open();
	}

	getColumnsForTable() {
		this.cols = [];
		this.cols.push({ field: 'title', header: this.translate.instant('indicator-target-name') });
		
		for (const time of this.times) {
			this.cols.push({ field: time.id, header: time.label });
		}

		if (this.month != 1) {
			this.cols.push({ field: 'sum1', header: `Tháng ${this.month} so với tháng ${this.month - 1} của năm báo cáo` });
		}
		this.cols.push({ field: 'sum2', header: `Tháng ${this.month} so với tháng cùng kỳ năm trước` });
		this.cols.push({ field: 'sum3', header: `Lũy kế đến tháng ${this.month} so với lũy kế cùng kỳ năm trước` });
	}

}