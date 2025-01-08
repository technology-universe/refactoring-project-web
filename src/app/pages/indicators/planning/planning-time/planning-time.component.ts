import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { TimeModel } from '../../shared/models/time.model';
import { TimeService } from '../../shared/services/time.service';
import { ValueTargetListTargetModel } from '../../shared/models/value-target-listtarget.model';
import { ValueTargetService } from '../../shared/services/value-target.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
	selector: 'app-planning-time',
	templateUrl: './planning-time.component.html',
	styleUrls: ['./planning-time.component.scss']
})
export class PlanningTimeComponent implements OnInit {
	scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

	planId: string;
	planDetail: PlanModel;

	year: string = '';
	times: TimeModel[] = [];

	page: number = 1;
	pageSize: number = 10;

	searchKey: string = "";
	sortBy: string = '';
	sortOrder: string = '';

	//delete modal
	@ViewChild(ConfirmModalComponent) deleteModal;
	title: string;
	subTitle: string;
	modalType: string;

	isLoading: boolean;
	module: string;
	allowEdit: boolean;

	constructor(private service: TimeService
		, private valueTargetService: ValueTargetService
		, private planService: PlanService

		, public toast: ToastrService
		, private router: Router
		, public activatedRoute: ActivatedRoute
		, public translate: TranslateService) {

		if (this.router.url.includes('/indicators/planning')) {
			this.module = 'planning';
		} else if (this.router.url.includes('/indicators/value-target')) {
			this.module = 'value-target';
		} else {
			this.module = 'report';
		}

		this.activatedRoute.params.subscribe(params => {
			this.planId = params.id;
		});

		this.activatedRoute.queryParams.subscribe(params => {
				this.year = params['year'];
		});

		if (this.module == "report") { this.allowEdit = false } else { this.allowEdit = true }
	}

	ngOnInit(): void {
		this.loadData();
	}

	loadData() {
		this.isLoading = true;
			this.valueTargetService.getTimeList(this.planId).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.times = result.data;
				} else {
					this.toast.error(result.message);
				}
				this.isLoading = false;
			}, error => {
				this.isLoading = false;
				this.toast.error(error.message);
			})

			this.planService.getDetail(this.planId).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.planDetail = result.data;
				} else {
					this.toast.error(result.message);
				}
			}, error => {
				this.toast.error(error.message);
			})
	}

	searchData(sortOrder: string, sortBy: string, searchKey: string) {

	}

	search($event) {
		this.page = 1
		this.searchKey = $event['search_string']
		this.searchData(this.sortOrder, this.sortBy, this.searchKey);
	}

	create() {
		this.router.navigate(['indicators/' + this.module + '/add-data', this.planId], { queryParams: { Module: this.module, year: this.year } });
	}

	edit(id: string) {
		this.router.navigate(['indicators/' + this.module + '/add-data', this.planId], { queryParams: { TimeId: id, year: this.year } });
	}

	delete(id: string) {
		this.title = "indicator-valuetarget-confirmdelete_title";
		this.subTitle = "indicator-valuetarget-confirmdelete_subtitle";
		this.modalType = "delete";
		this.deleteModal.open(id);
	}

	viewReport(id: string) {
		let queryParams = {
			PlanId: this.planId,
			TimeId: id,
			Report: this.planDetail.report.reportType
		}

		if (this.planDetail.report.reportType == "1") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report1'], { queryParams });
		} else if (this.planDetail.report.reportType == "2") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report2'], { queryParams });
		} else if (this.planDetail.report.reportType == "3") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report3'], { queryParams });
		} else if (this.planDetail.report.reportType == "4") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report4'], { queryParams });
    } else if (this.planDetail.report.reportType == "6") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report6'], { queryParams });
    } else if (this.planDetail.report.reportType == "7") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report7'], { queryParams });
		} else {
			this.router.navigate(['indicators/' + this.module + '/view-report/report8'], { queryParams });
		}
	}

	viewReportFull(id: string) {
		let queryParams = {
			PlanId: this.planId,
			TimeId: id,
			Report: this.planDetail.report.reportType
		}

		if (this.planDetail.report.reportType == "1") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report1full'], { queryParams });
		} else if (this.planDetail.report.reportType == "2") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report2full'], { queryParams });
		} else if (this.planDetail.report.reportType == "3") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report3full'], { queryParams });
		} else if (this.planDetail.report.reportType == "4") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report4full'], { queryParams });
    } else if (this.planDetail.report.reportType == "6") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report6full'], { queryParams });
    } else if (this.planDetail.report.reportType == "7") {
			this.router.navigate(['indicators/' + this.module + '/view-report/report7full'], { queryParams });
		} else {
			this.router.navigate(['indicators/' + this.module + '/view-report/report8full'], { queryParams });
		}
	}

	back() {
		this.router.navigate(['indicators/' + this.module], { queryParams: {} });
	}

	submit($event) {
		this.valueTargetService.deleteRange(this.planId, $event).subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.toast.success(this.translate.instant("delete-success"));
				this.loadData();
			} else {
				this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		});

		this.deleteModal.close();
	}

}
