import { Component, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PlanForecastModel } from '../../shared/models/plan-forecast.model';
import { PlanForecastService } from '../../shared/services/plan-forecast.service';

@Component({
	selector: 'app-planning-forecast',
	templateUrl: './planning-forecast.component.html',
	styleUrls: ['./planning-forecast.component.scss']
})
export class PlanningForecastComponent implements OnInit {

	@ViewChild('modalPlanForecast') private modalContent: TemplateRef<PlanningForecastComponent>
	private modalRef: NgbModalRef
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	planId: string;
	planForecastModels: PlanForecastModel[] = [];

	page: number = 1;
	pageSize: number = 10;
	
	constructor(private service: PlanForecastService

		, private modalService: NgbModal
		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {

	}

	open() {
		this.modalRef = this.modalService.open(this.modalContent)
		this.modalRef.result.then()
	}

	close() {
		this.modalRef.close();
		this.passEntry.emit();
	}

	loadData() {
		try {
			this.service.search("" ,"", "", this.planId).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.planForecastModels = result.data;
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
