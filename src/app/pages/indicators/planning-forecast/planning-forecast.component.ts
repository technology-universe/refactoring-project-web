import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';

import { PlanningForecastModalComponent } from './planning-forecast-modal/planning-forecast-modal.component';

import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { YearService } from '../shared/services/year.service';
import { YearModel } from '../shared/models/year.model';
import { TimeModel } from '../shared/models/time.model';
import { TimeService } from '../shared/services/time.service';

@Component({
  selector: 'app-planning-forecast',
  templateUrl: './planning-forecast.component.html',
  styleUrls: ['./planning-forecast.component.scss']
})
export class PlanningForecastComponent implements OnInit {
	plans: PlanModel[] = [];

	page: number = 1;
	pageSize: number = 10;

	searchKey: string = "";
	sortBy: string = '';
	sortOrder: string = '';

	year: string;
	years: YearModel[] = [];

	@ViewChild('PlanningForecastModal') private planningForecastModal: PlanningForecastModalComponent

	//delete modal
	@ViewChild(ConfirmModalComponent) deleteModal;
	title: string;
	subTitle: string;
	modalType: string;

	isLoading: boolean;

	isShowMenu: boolean;
	@ViewChild('planningDropDownMenu') planningDropDownMenu: ElementRef;

	fromToYear = [];
	fromToYearSel: number;
	type: string;

	constructor(private service: PlanService
		, private yearService: YearService
		, private timeService: TimeService

		, private router: Router
		, private toast: ToastrService
		, private translate: TranslateService) {

	}

	ngOnInit() {
		this.isShowMenu = false;

		//this.year = (new Date()).getFullYear().toString();
		this.year = '0';
		this.sortBy = "name";
		this.sortOrder = "asc";

		this.type = "1";

		this.loadFromToyear();
		//this.loadYear();	
	}

	ngAfterViewInit() {
		this.createTimeData();
	}

	showMenu() {
		if(this.isShowMenu) {
			this.planningDropDownMenu.nativeElement.classList.remove('planningDropDownMenu');
		} else {
			this.planningDropDownMenu.nativeElement.classList.add('planningDropDownMenu');
		}
		this.isShowMenu = !this.isShowMenu;
    }

	async loadFromToyear() {
		const result = <ApiReturnModel>await this.service.search("year", "desc", this.searchKey, "1", "", "").toPromise();
		for(let i = 0; i < result.data.length; ++i) {
			let plan = result.data[i];
			let newItem = { "id": i, "fromYear": plan.fromYear, "toYear": plan.toYear };

			let check = this.fromToYear.find(x => x.fromYear == newItem.fromYear && x.toYear == newItem.toYear)
			if(!check) {
				this.fromToYear.push(newItem);
			}
		}

		if(this.fromToYear.length > 0) {
			this.fromToYearSel = this.fromToYear[0].id;
			this.createYear();
			this.loadData(true);
		}
	}

	async changeFormToYear() {
		this.type = "1";
		this.year = "0";
		await this.createYear();
		await this.loadData(true);
	}

	async createYear() {
		this.years = [];
		let sel = this.fromToYear.find(x => x.id == this.fromToYearSel);
		for(let i = sel.fromYear; i <= sel.toYear; ++i) {
			let yearModel: YearModel =
			{
				"id": i,
				"year": i,
				"show": "1",
			};
			this.years.push(yearModel);
		}
	}

	async loadData(showLoading: boolean) {
		if(showLoading) {
			this.isLoading = true;
		}
		
		try {
			let year = (!this.year || this.year == "0") ? "" : this.year;

			if(year == "") {
				this.type = "1";
				year = this.fromToYear.find(x => x.id == this.fromToYearSel).fromYear;
			} else {
				this.type = "2";
			}

			const result = <ApiReturnModel>await this.service.search(this.sortBy, this.sortOrder, this.searchKey, this.type, "", year).toPromise();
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
		this.searchKey = $event['search_string'];
		this.loadData(false);
	}

	create(type: number) {
		this.router.navigate(['indicators/planning-forecast/create'], { queryParams: { "type": type } });
	}

	edit(id: string) {
		this.router.navigate(['indicators/planning-forecast/update', id], { queryParams: {} });
	}
	
	delete(id: string) {
		this.title = "indicator-plan-confirmdelete_title";
		this.subTitle = "indicator-plan-confirmdelete_subtitle";
		this.modalType = "delete";
		this.deleteModal.open(id);
	}

	submit($event) {
		try {
			this.service.delete($event).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("delete-success"));

					this.loadData(true);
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

	openForecastModal(planId: string) {      
		if(this.plans.find(x => x.id == planId).forecast) {
			this.planningForecastModal.planId = planId;
			this.planningForecastModal.loadData();
			this.planningForecastModal.open();
		}
    }

	createTimeData() {
		try {
			let year: number = new Date().getFullYear();

			this.timeService.createData(year).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					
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