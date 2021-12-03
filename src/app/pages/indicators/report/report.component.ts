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

/* import { PlanningForecastComponent } from '../planning/planning-forecast/planning-forecast.component'; */

import { PlanModel } from '../shared/models/plan.model';
import { PlanService } from '../shared/services/plan.service';
import { TimeModel } from '../shared/models/time.model';
import { TimeService } from '../shared/services/time.service';
import { ValueTargetService } from '../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../shared/models/value-target-listtarget.model';

@Component({
	selector: 'app-report',
	templateUrl: './report.component.html',
	styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {

	constructor() {
	}

	ngOnInit(): void {

	}

	back() {
		
	}
}