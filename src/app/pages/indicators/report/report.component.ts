import { Component, OnInit, ViewChild } from '@angular/core';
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

import { ReportModel } from '../shared/models/report.model';
import { ReportService } from '../shared/services/report.service';
import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { TargetModel } from '../shared/models/target.model';
import { TargetService } from '../shared/services/target.service';
import { UnitModel } from '../../category/shared/models/unit.model';
import { UnitService } from '../../category/shared/services/unit.service';
import { TimeModel } from '../shared/models/time.model';
import { TimeService } from '../shared/services/time.service';
import { PlanForecastModel } from '../shared/models/plan-forecast.model';
import { PlanForecastService } from '../shared/services/plan-forecast.service';
import { ValueTargetService } from '../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../shared/models/value-target-listtarget.model';

@Component({
	selector: 'app-report',
	templateUrl: './report.component.html',
	styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {
	apiUrl = environment.MAIN_API_URL;
	folder = Constant.INDICATOR_ICON_DOWNLOAD.replace("{id}", "");

	reportId: string;
	fromMonth: number;
	fromYear: number;
	toMonth: number;
	toYear: number;

	reports: ReportModel[] = [];
	planDetail: PlanModel;
	timeDetail: TimeModel;
	valueTargetListTargets: ValueTargetListTargetModel[] = [];

	treeNodes: TreeNode[] = [];
	treeService: TreeService;

	loading: boolean;
	
	constructor(private planService: PlanService
        , private reportService: ReportService
        , private targetService: TargetService
        , private valueTargetService: ValueTargetService
        , private unitService: UnitService
        , private planForecastService: PlanForecastService
		, private timeService: TimeService

        , private toast: ToastrService
        , private routerService: Router
        , private activatedRoute: ActivatedRoute
        , private translate: TranslateService) {
	}

	ngOnInit(): void {
		let toDateTime = new Date();
		this.toMonth = (toDateTime.getMonth() + 1);
		this.toYear = toDateTime.getFullYear();
		let fromDateTime = new Date();
		fromDateTime.setDate(1);
		fromDateTime.setMonth(fromDateTime.getMonth() - 1);
		this.fromMonth = (fromDateTime.getMonth() + 1);
		this.fromYear = fromDateTime.getFullYear();

		this.loadReport();
	}

	async loadReport() {
        try {
            const result = <ApiReturnModel>await this.reportService.getList().toPromise();
            if (result.code == 0) {
                this.reports = result.data;
                this.reportId = this.reports[0].reportId;
            } else {
                this.toast.error(result.message);
            }
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

	async getTimeDetail() {
		const result = <ApiReturnModel>await this.timeService.search("", "", "", "1", this.toYear.toString(), this.toMonth.toString()).toPromise();
		if (result.code == 0) {
			if(result.data.length > 0) {
				this.timeDetail = result.data[0];
			} else {
				this.toast.error("Tháng báo cáo không đứng");
				throw new Error("Tháng báo cáo không đứng");
			}			
		}
	}

	async getPlanDetail() {
		const resultPlanModel = <ApiReturnModel>await this.planService.search("", "", "", "", this.reportId, this.toYear.toString()).toPromise();
		if (resultPlanModel.code == 0) {
			if(resultPlanModel.data.length > 0) {
				this.planDetail = resultPlanModel.data[0];
			} else {
				this.toast.error("Kế hoạch của báo cáo không đúng");
				throw new Error("Kế hoạch của báo cáo không đúng");
			}	
		}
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

				value: jsonNode.value,

				compare1: jsonNode.compare1,
				compare2: jsonNode.compare2,
				compare3: jsonNode.compare3,
			}
		}
		return newNode;
	}

	async viewReport() {
		try {
			await this.getTimeDetail();
			await this.getPlanDetail();

			const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planDetail.id, this.timeDetail.id).toPromise();
			if (result.code == 0) {
				this.valueTargetListTargets = result.data;
				
				this.treeService = new TreeService();
				this.treeService.expandAll = true;
				this.valueTargetListTargets.forEach(x => {
					let treeNode = this.json2TreeNode(x);
					let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
					this.treeService.nodeArray.push(treeNodeItem);
				});
				this.treeService.buildTree();

				this.treeNodes = this.treeService.treeNodes;
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	async exportExcel() {
		try {
			await this.getTimeDetail();
			await this.getPlanDetail();

			this.valueTargetService.exportReport(this.planDetail.id, this.timeDetail.id).subscribe(rs => {
				Basic.exportExcel(rs, "ValueTargetListTarget");
			})

		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	async exportExcelFull() {
		try {
			await this.getTimeDetail();
			await this.getPlanDetail();

			this.valueTargetService.exportReportFull(this.planDetail.id, this.timeDetail.id).subscribe(rs => {
				Basic.exportExcel(rs, "ValueTargetListTarget");
			})

		} catch (error) {
			this.toast.error(error.statusText);
		}
	}	
}