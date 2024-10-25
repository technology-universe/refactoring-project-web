import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { Constant } from '@app/core/constant/api-main/Constant';

import { IconModel } from '../shared/models/icon.model';
import { IconService } from '../shared/services/icon.service';
import { IconCreateModalComponent } from './icon-create-modal/icon-create-modal.component';
import { ReportModel } from '../shared/models/report.model';
import { ReportService } from '../shared/services/report.service';
import { IconSelectModalComponent } from './icon-select-modal/icon-select-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
	selector: 'app-icon',
	templateUrl: './icon.component.html',
	styleUrls: ['./icon.component.scss']
})
export class IconComponent implements OnInit {
	scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
	apiUrl = environment.MAIN_API_URL;
	folder = Constant.INDICATOR_ICON_DOWNLOAD.replace("{id}", "");
	
	icons: IconModel[] = [];
	reports: ReportModel[] = [];

	type: string ="";
	reportId: string = "";
	searchKey: string = "";
	sortBy: string = "createdAt";
	sortOrder: string = "asc";

	@ViewChild(ConfirmModalComponent) deleteIconModal;
	title: string;
	subTitle: string;
	modalType: string;

	page: number = 1;
	pageSize: number = 10;

	active: string;
	isLoading: boolean;

	@ViewChild(IconCreateModalComponent) private iconCreateModalComponent: IconCreateModalComponent
	@ViewChild(IconSelectModalComponent) private iconSelectModalComponent: IconSelectModalComponent

	constructor(private iconService: IconService
		, private reportService: ReportService

		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.loadData();
	}

	ngAfterViewInit() {
		this.iconCreateModalComponent.passEntry.subscribe(() => {
			this.closeIconModal();
		})

		this.iconSelectModalComponent.passEntry.subscribe(() => {
			this.closeReportModal();
		})
	}

	changeTab($event) {
		this.active = $event.nextId;
	}

	onTypeChange(id: string) {
		this.type = id;
		this.loadIcon();
	}

	onReportIdChange(id: string) {
		this.reportId = id;
		this.loadIcon();
	}

	loadData() {
		this.loadIcon();
		this.loadReport();
	}

	loadIcon() {
		this.iconService.search(this.type, this.reportId, this.sortBy, this.sortOrder, this.searchKey).subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.icons = result.data;
			} else {
				this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})
	}

	loadReport() {
		this.reportService.getList().subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.reports = result.data;
			} else {
				this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})
	}

	closeIconModal() {
		this.loadIcon();
	}

	createIcon() {
		this.openIconModal();
	}

	openIconModal() {
		this.iconCreateModalComponent.isCreatePage = true;

		this.iconCreateModalComponent.resetForm();
		this.iconCreateModalComponent.open();
	}

	editIcon(id: string) {
		this.iconCreateModalComponent.isCreatePage = false;
		this.iconCreateModalComponent.iconId = id;

		this.iconCreateModalComponent.loadData();
		this.iconCreateModalComponent.open();
	}

	deleteIcon(id: string) {
		this.title = "Xác nhận xóa icon này";
		this.subTitle = "Bạn có chắc chắn muốn xóa icon này";
		this.modalType = "delete";
		this.deleteIconModal.open(id);
	}

	handleSubmitSuccess($event) {
		this.loadData();
	}

	submitIconDelete($event) {
		this.iconService.delete($event).subscribe(rs => {
			let result = rs as ApiReturnModel;
			if (result.code == 0) {
				this.toast.success(this.translate.instant("delete-success"));
				this.loadIcon();
			} else {
				this.toast.error(result.message);
			}
		}, error => {
			this.toast.error(error.message);
		})

		this.deleteIconModal.close();
	}

	editReport(id: string) {
		this.iconSelectModalComponent.report = this.reports.find(x => x.id == id);
		
		this.iconSelectModalComponent.loadIcon();
		this.iconSelectModalComponent.open();
	}

	closeReportModal() {
		this.loadReport();
	}

	showHideIcon(id: string) {
		let iconModel = this.icons.find(x => x.id == id);

			if(iconModel) {
				iconModel.show = (iconModel.show == "1" ? "0" : "1");

				this.iconService.update(iconModel).subscribe(rs => {
					let result = rs as ApiReturnModel;
					if (result.code == 0) {
						this.toast.success(this.translate.instant("update-success"));
						this.loadIcon();
					} else {
						this.toast.error(result.message);
					}
				}, error => {
					this.toast.error(error.message);
				})
			}	
	}
}
