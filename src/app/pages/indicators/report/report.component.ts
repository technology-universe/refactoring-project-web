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
import { ValueTargetModel } from '../shared/models/value-target.model';
import { forEachTrailingCommentRange } from 'typescript';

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
	timeFromDetail: TimeModel;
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
		this.fromMonth = 1;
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

	async getTimeModel(year: string, month: string) {
		const result = <ApiReturnModel>await this.timeService.search("", "", "", "1", year, month).toPromise();
		if (result.code == 0) {
			if(result.data.length > 0) {
				return result.data[0];
			} else {
				this.toast.error("Tháng báo cáo không đứng");
				throw new Error("Tháng báo cáo không đứng");
			}			
		}
	}

	async getTimeDetail() {
		let checkToDate: Date = new Date(this.toYear.toString() + '-' +  this.toMonth.toString() + '-01');
		let checkFormDate: Date = new Date(this.fromYear.toString() + '-' +  this.fromMonth.toString() + '-01');

		if(checkToDate.getTime() < checkFormDate.getTime()) {
			this.toast.error("Tháng báo cáo không đứng");
			throw new Error("Tháng báo cáo không đứng");
		} else {
			this.timeDetail = await this.getTimeModel(this.toYear.toString(), this.toMonth.toString());
			this.timeFromDetail = await this.getTimeModel(this.fromYear.toString(), this.fromMonth.toString());
		}
	}

	async getThangTruoc() {
		let date: Date = new Date(this.timeDetail.startDate);
		date.setMonth(date.getMonth() - 1);

		return await this.getTimeModel(date.getFullYear().toString(), (date.getMonth() + 1).toString());
	}

	async getCungKyNamTruoc() {
		let date: Date = new Date(this.timeDetail.startDate);
		date.setFullYear(date.getFullYear() - 1);

		return await this.getTimeModel(date.getFullYear().toString(), (date.getMonth() + 1).toString());
	}

	async getLuyKe() {
		let toDate: Date = new Date(this.timeDetail.startDate);
		let fromDate: Date = new Date(this.timeDetail.startDate);

		let result: TimeModel[] = [];

		while(true){
			let t = await this.getTimeModel(fromDate.getFullYear().toString(), (fromDate.getMonth() + 1).toString());
			result.push(t);

			fromDate.setMonth(fromDate.getMonth() + 1);
			if(fromDate.getTime() > toDate.getTime()) {
				break;
			}
		}

		return result;
	}

	async getValueTargetModel(timeModel: TimeModel){
		const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planDetail.id, timeModel.id).toPromise();
		if (result.code == 0) {
			return result.data as ValueTargetListTargetModel[];
		} else {
			this.toast.error("Không tìm thấy dữ liệu tháng của tháng báo cáo");
			throw new Error("Không tìm thấy dữ liệu tháng của tháng báo cáo");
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

				// So với tháng trước
				//thangTruoc: this.number2String2(thangTruoc),
				//cungKyNamTruoc: this.number2String2(cungKyNamTruoc),
				//luyKe: this.number2String2(luyKe),
			}
		}
		return newNode;
	}

	async viewReport() {
		try {
			this.loading = true;

			await this.getTimeDetail();
			await this.getPlanDetail();

			/* let thangTruocTimeModel: TimeModel = await this.getThangTruoc();
			let cungKyNamTruocTimeModel: TimeModel = await this.getCungKyNamTruoc();
			let lyKeTimeModel: TimeModel[] = await this.getLuyKe();

			let thangTruocValueTargets: ValueTargetListTargetModel[] = await this.getValueTargetModel(thangTruocTimeModel);
			let cungKyNamTruocValueTargets: ValueTargetListTargetModel[] = await this.getValueTargetModel(cungKyNamTruocTimeModel);
			let luykeValueTargets: ValueTargetListTargetModel[][] = [];
			for(let i = 0 ; i < lyKeTimeModel.length; ++i) {
				let v = await this.getValueTargetModel(lyKeTimeModel[i]);
				luykeValueTargets.push(v);
			}

			this.valueTargetListTargets = await this.getValueTargetModel(this.timeDetail); */


			const result = <ApiReturnModel>await this.valueTargetService.getTargetListFromTo(this.planDetail.id, this.timeFromDetail.id, this.timeDetail.id).toPromise();
			if (result.code == 0) {
				this.valueTargetListTargets = result.data;
			} else {
				this.toast.error("Không tìm thấy dữ liệu tháng của tháng báo cáo");
				throw new Error("Không tìm thấy dữ liệu tháng của tháng báo cáo");
			}
			
			this.treeService = new TreeService();
			this.treeService.expandAll = true;
			this.valueTargetListTargets.forEach(x => {
				//let thangTruocValueTarget: ValueTargetListTargetModel = thangTruocValueTargets.find(o => o.id == x.id);
				//let cungKyNamTruocValueTarget: ValueTargetListTargetModel = cungKyNamTruocValueTargets.find(o => o.id == x.id);

				//let soVoiThangTruoc = thangTruocValueTarget.value ? 100 * this.string2Number(x.value) / this.string2Number(thangTruocValueTarget.value) : null;
				//let soVoiCungKyNamTruoc = cungKyNamTruocValueTarget.value ? 100 * this.string2Number(x.value) / this.string2Number(cungKyNamTruocValueTarget.value) : null;

				let treeNode = this.json2TreeNode(x);
				let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
				this.treeService.nodeArray.push(treeNodeItem);
			});
			this.treeService.buildTree();

			this.treeNodes = this.treeService.treeNodes;

		} catch (error) {
			this.toast.error(error.statusText);
		}

		this.loading = false;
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

	number2String2(src: number) {
		if(!src) {
			return "";
		}
		let src2 = Math.round(src * 100) / 100;
        return src2.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    fixNumber(src: number) {
        return Number(src.toFixed(10));
    }

	async exportExcel() {
		try {
			await this.getTimeDetail();
			await this.getPlanDetail();

			this.valueTargetService.exportReportFromTo(this.planDetail.id, this.timeFromDetail.id, this.timeDetail.id).subscribe(rs => {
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

			this.valueTargetService.exportReportFullFromTo(this.planDetail.id, this.timeFromDetail.id, this.timeDetail.id).subscribe(rs => {
				Basic.exportExcel(rs, "ValueTargetListTarget");
			})

		} catch (error) {
			this.toast.error(error.statusText);
		}
	}	
}