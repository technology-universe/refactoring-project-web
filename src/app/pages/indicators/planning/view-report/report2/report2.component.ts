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

import { PlanningForecastComponent } from '../../planning-forecast/planning-forecast.component';

import { PlanModel } from '../../../shared/models/plan.model';
import { PlanService } from '../../../shared/services/plan.service';
import { TimeModel } from '../../../shared/models/time.model';
import { TimeService } from '../../../shared/services/time.service';
import { ValueTargetService } from '../../../shared/services/value-target.service';
import { ValueTargetListTargetModel } from '../../../shared/models/value-target-listtarget.model';

@Component({
  selector: 'app-report2',
  templateUrl: './report2.component.html',
  styleUrls: ['./report2.component.scss']
})
export class Report2Component implements OnInit {
	apiUrl = environment.MAIN_API_URL;
	folder = Constant.INDICATOR_ICON_DOWNLOAD.replace("{id}", "");

  @ViewChild('PlanningForecastModal') private planningForecastModal: PlanningForecastComponent

  planId: string;
  planDetail: PlanModel;

  timeId: string;
  timeDetail: TimeModel;
  currentValueModel: ValueTargetListTargetModel[];
  month: number;
  year: number;

  module: string;

  loading: boolean;
  treeNodes: TreeNode[] = [];
  treeService: TreeService;

  scrollHeight: string;

  constructor(private service: TimeService
    , private valueTargetService: ValueTargetService
    , private planService: PlanService
    , private timeService: TimeService

    , public toast: ToastrService
    , public translate: TranslateService
    , private routerService: Router
    , public activatedRoute: ActivatedRoute) {
    this.activatedRoute.queryParams.subscribe(params => {
      this.planId = params['PlanId'];
      this.timeId = params['TimeId'];
      this.module = params['Module'];
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.loadData_plan();
    this.loadData_times();
    this.loadData_valueTarget();
  }

  loadData_plan() {
    try {
      this.planService.getDetail(this.planId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.planDetail = result.data;

          this.scrollHeight = (window.innerHeight - 310).toString() + "px";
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

  async loadData_times() {
    try {
      const resultTime = <ApiReturnModel>await this.timeService.getDetail(this.timeId).toPromise();
      if (resultTime.code == 0) {
        this.timeDetail = resultTime.data;
        let t = new Date(this.timeDetail.startDate);
        this.month = t.getMonth() + 1;
        this.year = t.getFullYear();
      } else { this.toast.error(resultTime.message); }
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  async loadData_valueTarget() {
    try {
      const result = <ApiReturnModel>await this.valueTargetService.getTargetList(this.planId, this.timeId).toPromise();
      if (result.code == 0) {
        this.currentValueModel = result.data;
        
        this.treeService = new TreeService();
        this.treeService.expandAll = true;
        this.currentValueModel.forEach(x => {
          let treeNode = this.json2TreeNode(x);
          let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
          this.treeService.nodeArray.push(treeNodeItem);
        });
        this.treeService.buildTree();

        this.treeNodes = this.treeService.treeNodes;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.statusText);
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
        
        valueUnitId: jsonNode.valueUnitId,
        valueUnitName: jsonNode.valueUnitName,
        valueTarget: jsonNode.valueTarget,
        valueForecast: jsonNode.valueForecast,

        amountUnitId: jsonNode.amountUnitId,
        amountUnitName: jsonNode.amountUnitName,
        amountTarget: jsonNode.amountTarget,
        amountForecast: jsonNode.amountForecast,

        data1Value: jsonNode.data1Value,
        data1Amount: jsonNode.data1Amount,
        data2Value: jsonNode.data2Value,
        data2Amount: jsonNode.data2Amount,
        data3Value: jsonNode.data3Value,
        data3Amount: jsonNode.data3Amount,
        data4Value: jsonNode.data4Value,
        data4Amount: jsonNode.data4Amount,
        data5Value: jsonNode.data5Value,
        data5Amount: jsonNode.data5Amount,

        compare1: jsonNode.compare1,
        compare1Amount: jsonNode.compare1Amount,
        compare2: jsonNode.compare2,
        compare2Amount: jsonNode.compare2Amount,
        compare3: jsonNode.compare3,
        compare3Amount: jsonNode.compare3Amount,
      }
    }
    return newNode;
  }

  exportExcel() {
    try {
      this.valueTargetService.exportReport(this.planId, this.timeId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  exportExcelFull() {
    try {
      this.valueTargetService.exportReportFull(this.planId, this.timeId).subscribe(rs => {
        Basic.exportExcel(rs, "ValueTargetListTarget");
      })

    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  back() {
    this.routerService.navigate(['indicators/planning/time', this.planId], { queryParams: { Module: this.module } });
  }

  openForecastModal() {
    this.planningForecastModal.planId = this.planId;

    this.planningForecastModal.loadData();
    this.planningForecastModal.open();
  }

}
