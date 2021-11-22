import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { YearModel } from '../shared/models/year.model';
import { YearService } from '../shared/services/year.service';

@Component({
	selector: 'app-value-target',
	templateUrl: './value-target.component.html',
	styleUrls: ['./value-target.component.scss']
})
export class ValueTargetComponent implements OnInit {
	plans: PlanModel[] = [];

	page: number = 1;
	pageSize: number = 10;

	searchKey: string = "";
	sortBy: string = '';
	sortOrder: string = '';
	year: string;

	years: YearModel[] = [];

	isLoading: boolean;

	constructor(private service: PlanService
		, private yearService: YearService

		, private router: Router
		, public toast: ToastrService
		, private routerService: Router
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.year = (new Date()).getFullYear().toString();
		this.sortBy = "name";
		this.sortOrder = "asc";

		this.loadYear();		
	}

	async loadYear() {
		try {
			const result = <ApiReturnModel>await this.yearService.search("", "desc", "").toPromise();
			if (result.code == 0) {
				this.years = result.data.filter(x => x.show == '1');

				let currentYearString: String = (new Date()).getFullYear().toString();
				let currentYearModel: YearModel = this.years.find(x => x.year == currentYearString);
				this.year = currentYearModel ? currentYearModel.year : '0';

				this.loadData(true);
			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	async loadData(showLoading: boolean) {
		if(showLoading) {
			this.isLoading = true;
		}
		
		try {
			const result = <ApiReturnModel>await this.service.search(this.sortBy, this.sortOrder, this.searchKey, "", (!this.year || this.year == "0") ? "" : this.year).toPromise();
			if (result.code == 0) {
				this.plans = result.data;
			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}

		if(showLoading) {
			this.isLoading = false;
		}
	}

	search($event) {
		this.page = 1
		this.searchKey = $event['search_string']
		this.loadData(false);
	}

	addTime(id: string) {
		this.routerService.navigate(['indicators/planning/time', id], { queryParams: { Module: "value" } });
	}
}
