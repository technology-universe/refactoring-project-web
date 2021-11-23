import { Component, Output, OnInit, TemplateRef, ViewChild, EventEmitter } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';

import { PlanTargetModel } from '../../shared/models/plan-target.model';
import { PlanTargetService } from '../../shared/services/plan-target.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';

@Component({
	selector: 'app-plan-target-create',
	templateUrl: './plan-target-create.component.html',
	styleUrls: ['./plan-target-create.component.scss']
})
export class PlanTargetCreateComponent implements OnInit {

	@ViewChild('modalPlanTarget') private modalContent: TemplateRef<PlanTargetCreateComponent>;
	private modalRef: NgbModalRef
	@Output() passEntry: EventEmitter<any> = new EventEmitter();

	isCreatePage: boolean;
	actionFormGroup: FormGroup;
	
	planTargetId: string;
	planTargetDetail: PlanTargetModel;

	constructor(private modalService: NgbModal
		, private planTargetService: PlanTargetService
		, public reportService: ReportService

		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
		this.actionFormGroup = new FormGroup({
			id: new FormControl(''),
			name: new FormControl(''),
			description: new FormControl(''),
			parentId: new FormControl(''),
		});
	}

	open() {
		this.modalRef = this.modalService.open(this.modalContent)
		this.modalRef.result.then()
	}

	close() {
		this.modalRef.close();
		this.passEntry.emit();
	}

	async loadData() {
		try {
			const result = <ApiReturnModel>await this.planTargetService.getDetail(this.planTargetId).toPromise();
			if (result.code == 0) {
				this.planTargetDetail = result.data;

				this.actionFormGroup.setValue({
					"id": this.planTargetDetail.id,
					"name": this.planTargetDetail.name,
					"description": this.planTargetDetail.description,
					"parentId": this.planTargetDetail.parentId
				});
			} else {
				this.toast.error(result.message);
			}
		} catch (error) {
			this.toast.error(error.statusText);
		}
	}

	submit() {
		try {
			const form = this.actionFormGroup.value;
			let data = form as PlanTargetModel;

			this.planTargetService.update(data).subscribe(rs => {
				let result = rs as ApiReturnModel;
				if (result.code == 0) {
					this.toast.success(this.translate.instant("update-success"));
					this.close();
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
