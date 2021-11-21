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

	planTargetId: string;

	isCreatePage: boolean;
	actionFormGroup: FormGroup;
	planTarget: PlanTargetModel;

	constructor(private modalService: NgbModal
		, private planTargetService: PlanTargetService
		, public reportService: ReportService

		, public toast: ToastrService
		, public translate: TranslateService) { }

	ngOnInit(): void {
	}

	submit() {

	}

	close() {

	}

}
