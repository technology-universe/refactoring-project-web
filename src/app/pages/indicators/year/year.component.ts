import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Location } from '@angular/common';

import { YearCreateModalComponent } from './year-create-modal/year-create-modal.component';
import { OriginCreateModalComponent } from './origin-create-modal/origin-create-modal.component';

import { YearModel } from '../shared/models/year.model';
import { YearService } from '../shared/services/year.service';
import { OriginModel } from '../shared/models/origin.model';
import { OriginService } from '../shared/services/origin.service';
import { TimeModel } from '../shared/models/time.model';
import { TimeService } from '../shared/services/time.service';

@Component({
	selector: 'app-year',
	templateUrl: './year.component.html',
	styleUrls: ['./year.component.scss']
})
export class YearComponent implements OnInit {
	years: YearModel[] = [];
	origins: OriginModel[] = [];

	//delete modal
	@ViewChild('confirmYearDeleteModal') deleteYearModal;
	@ViewChild('confirmOrginDeleteModal') deleteOriginModal;
	title: string;
	subTitle: string;
	modalType: string;

	active: string;
	isLoading: boolean;

	timeModels: TimeModel[] = [];

	page: number = 1;
	pageSize: number = 10;

	@ViewChild(YearCreateModalComponent) private yearCreateModalComponent: YearCreateModalComponent
	@ViewChild(OriginCreateModalComponent) private originCreateModalComponent: OriginCreateModalComponent

	constructor(private yearService: YearService
		, private originService: OriginService
		, private timeService: TimeService

		, private location: Location
		, private router: Router
		, public toast: ToastrService
		, private routerService: Router
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.loadData();
	}

	ngAfterViewInit() {
		this.yearCreateModalComponent.passEntry.subscribe(() => {
			this.closeYearModal();
		})

		this.originCreateModalComponent.passEntry.subscribe(() => {
			this.closeOriginModal();
		})
	}

	changeTab($event) {
		this.active = $event.nextId;
		//this.location.replaceState("indicators/year" + this.active);
	}

	loadData() {
		this.loadYear();
		this.loadOrigin();
		this.loadTime();
	}

	loadYear() {
		try {
			this.yearService.getList().subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.years = result.data;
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

	loadOrigin() {
		try {
			this.originService.getList().subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.origins = result.data;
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

	loadTime() {
		try {
			this.timeService.getList().subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.timeModels = result.data;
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

	closeYearModal() {
		this.loadYear();
	}

	createYear() {
		this.openYearModal();
	}

	openYearModal() {
		this.yearCreateModalComponent.isCreatePage = true;
		this.yearCreateModalComponent.isShow = true;

		this.yearCreateModalComponent.resetForm();
		this.yearCreateModalComponent.open();
	}

	editYear(id: string) {
		this.yearCreateModalComponent.isCreatePage = false;
		this.yearCreateModalComponent.yearId = id;

		this.yearCreateModalComponent.loadData();
		this.yearCreateModalComponent.open();
	}

	deleteYear(id: string) {
		this.title = "Xác nhận xóa năm báo cáo";
		this.subTitle = "Bạn có chắc chắn muốn xóa năm báo cáo này";
		this.modalType = "delete";
		this.deleteYearModal.open(id);
	}

	submitYearDelete($event) {
		try {
			this.yearService.delete($event).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("delete-success"));
					this.loadYear();
				} else {
					this.toast.error(result.message);
				}
			}, error => {
				this.toast.error(error.statusText);
			})
		} catch (error) {
			this.toast.error(error.statusText);
		}

		this.deleteYearModal.close();
	}

	closeOriginModal() {
		this.loadOrigin();
	}

	createOrigin() {
		this.openOriginModal();
	}

	openOriginModal() {
		this.originCreateModalComponent.isCreatePage = true;
		this.originCreateModalComponent.isShow = true;

		this.originCreateModalComponent.resetForm();
		this.originCreateModalComponent.open();
	}

	editOrigin(id: string) {
		this.originCreateModalComponent.isCreatePage = false;
		this.originCreateModalComponent.originId = id;

		this.originCreateModalComponent.loadData();
		this.originCreateModalComponent.open();
	}

	deleteOrigin(id: string) {
		this.title = "Xác nhận xóa năm gốc";
		this.subTitle = "Bạn có chắc chắn muốn xóa năm gốc này";
		this.modalType = "delete";
		this.deleteOriginModal.open(id);
	}

	submitOriginDelete($event) {
		try {
			this.originService.delete($event).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("delete-success"));
					this.loadOrigin();
				} else {
					this.toast.error(result.message);
				}
			}, error => {
				this.toast.error(error.statusText);
			})
		} catch (error) {
			this.toast.error(error.statusText);
		}

		this.deleteOriginModal.close();
	}

	createTimeData() {
		try {
			let year: number = new Date().getFullYear();

			this.timeService.createData(year).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("create-success"));
					this.loadTime();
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

	showHideTime(id: string) {
		try {
			let selectTimeModel = this.timeModels.find(x => x.id == id);

			if(selectTimeModel) {
				selectTimeModel.show = (selectTimeModel.show == "1" ? "0" : "1");

				this.timeService.update(selectTimeModel).subscribe(rs => {
					let result = rs as ApiReturnModel;
					if (result.code == 0) {
						this.toast.success(this.translate.instant("update-success"));
						this.loadTime();
					} else {
						this.toast.error(result.message);
					}
				}, error => {
					this.toast.error(error.statusText);
				})
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	showHideYear(id: string) {
		try {
			let selectYearModel = this.years.find(x => x.id == id);

			if(selectYearModel) {
				selectYearModel.show = (selectYearModel.show == "1" ? "0" : "1");

				this.yearService.update(selectYearModel).subscribe(rs => {
					let result = rs as ApiReturnModel;
					if (result.code == 0) {
						this.toast.success(this.translate.instant("update-success"));
						this.loadYear();
					} else {
						this.toast.error(result.message);
					}
				}, error => {
					this.toast.error(error.statusText);
				})
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	showHideOrigin(id: string) {
		try {
			let originModel = this.origins.find(x => x.id == id);

			if(originModel) {
				originModel.show = (originModel.show == "1" ? "0" : "1");

				this.originService.update(originModel).subscribe(rs => {
					let result = rs as ApiReturnModel;
					if (result.code == 0) {
						this.toast.success(this.translate.instant("update-success"));
						this.loadOrigin();
					} else {
						this.toast.error(result.message);
					}
				}, error => {
					this.toast.error(error.statusText);
				})
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

}
