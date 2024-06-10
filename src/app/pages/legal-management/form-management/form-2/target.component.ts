import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { TreeNode } from 'primeng/api';
import { TreeNodeItem } from '@core/services/tree/tree-node-item';
import { TreeService } from '@core/services/tree/tree.service';
import { PlanTargetCreateComponent } from './plan-target-create/plan-target-create.component';

import { PlanTargetModel } from '../../shared/models/plan-target.model';
import { PlanTargetService } from '../../shared/services/plan-target.service';
import { TargetModel } from '../../shared/models/target.model';
import { TargetService } from '../../shared/services/target.service';
import { ReportModel } from '../../shared/models/report.model';
import { ReportService } from '../../shared/services/report.service';
import { ValueTargetService } from '../../shared/services/value-target.service';
import { ParentTargetCreateComponent } from './parent-target-create/parent-target-create.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-target',
  templateUrl: './target.component.html',
  styleUrls: ['./target.component.scss'],
})
export class TargetComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  planTargets: PlanTargetModel[] = [];

  reportId: string;
  reports: ReportModel[] = [];

  treeNodePlanTargets: TreeNode[] = [];
  treeNodeTargets: TreeNode[] = [];
  treeServicePlanTarget: TreeService;
  treeServiceTarget: TreeService;

  @ViewChild('confirmDeleteModal') confirmDeleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  @ViewChild(PlanTargetCreateComponent)
  private planTargetCreateComponent: PlanTargetCreateComponent;
  @ViewChild(ParentTargetCreateComponent)
  private parentTargetCreateComponent: ParentTargetCreateComponent;

  isLoading: boolean;
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sortBy: string = '';
  sortOrder: string = 'asc';
  scrollHeight: string;

  listToDelete: PlanTargetModel[] = [];

  constructor(
    private planTargetService: PlanTargetService,
    private targetService: TargetService,
    private reportService: ReportService,
    private valueTargetService: ValueTargetService,
    private _basicService: BasicService,
    private toast: ToastrService,
    private translate: TranslateService
  ) {
    this.treeServicePlanTarget = new TreeService();
    this.treeServicePlanTarget.expandAll = true;
    this.treeServiceTarget = new TreeService();
    this.treeServiceTarget.expandAll = true;
  }

  async ngOnInit() {
    await this.loadReport();
  }

  ngAfterViewInit() {
    this.planTargetCreateComponent.passEntry.subscribe(() => {
      this.closePlanTarget();
    });

    this.scrollHeight = (window.innerHeight - 280).toString() + 'px';
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this.loadNodes(false);
  }

  onReportIdChange(id: string) {
    this.reportId = id;
    this.loadNodes(true);
  }

  async loadReport() {
    try {
      const result = <ApiReturnModel>(
        await this.reportService.getList().toPromise()
      );
      if (result.code == 0) {
        this.reports = result.data;
        this.reportId = this.reports[0].reportId;

        this.loadNodes(true);
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  json2TreeNode(jsonNode: any): TreeNode {
    let newNode: TreeNode = {
      leaf: jsonNode.childCount == 0,
      data: {
        id: jsonNode.id,
        name: jsonNode.name,
        description: jsonNode.description,
        parentId: jsonNode.parentId,
        createdAt: jsonNode.createdAt,
      },
    };
    return newNode;
  }

  async loadNodes(showLoading: boolean) {
    try {
      if (showLoading) {
        this.isLoading = true;
      }

      let report = !this.reportId || this.reportId == '0' ? '' : this.reportId;

      const result = <ApiReturnModel>(
        await this.planTargetService
          .search(this.sortBy, this.sortOrder, this.searchKey, report)
          .toPromise()
      );
      if (result.code == 0) {
        this.planTargets = result.data;

        this.treeServicePlanTarget = new TreeService();
        this.treeServicePlanTarget.expandAll = true;
        this.planTargets.forEach((x) => {
          let treeNode = this.json2TreeNode(x);
          let treeNodeItem = new TreeNodeItem(x.id, x.parentId, treeNode);
          this.treeServicePlanTarget.nodeArray.push(treeNodeItem);
        });
        this.treeServicePlanTarget.buildTree();

        this.treeNodePlanTargets = this.treeServicePlanTarget.treeNodes;
      } else {
        this.toast.error(result.message);
      }
    } catch (error) {
      this.toast.error(error.message);
    }

    if (showLoading) {
      this.isLoading = false;
    }
  }

  closePlanTarget() {
    this.loadNodes(true);
  }

  handleBack($event) {
    this._basicService.backToPreviousPage('form');
  }

  createParentTarget() {
    this.parentTargetCreateComponent.open();
  }
  
  createPlanTarget() {
    this.planTargetCreateComponent.isCreatePage = true;
    this.planTargetCreateComponent.open();
  }

  editPlanTarget(id: string) {
    this.planTargetCreateComponent.isCreatePage = false;
    this.planTargetCreateComponent.planTargetId = id;
    this.planTargetCreateComponent.report = this.reports.find(
      (x) => (x.id = this.reportId)
    );

    this.planTargetCreateComponent.resetView();
    this.planTargetCreateComponent.loadIcon();
    this.planTargetCreateComponent.loadData();
    this.planTargetCreateComponent.loadNodes();
    this.planTargetCreateComponent.open();
  }

  deletePlanTarget(id: string) {
    this.title = 'indicator-target-confirmdelete_title';
    this.subTitle = 'indicator-target-confirmdelete_subtitle';
    this.modalType = 'delete';
    this.confirmDeleteModal.open(id);
  }

  async submitDelete(planTargetId) {		
    this.toast.info('Tính năng đang trong quá trình phát triển');
		return;
    // try {
    //   // Tìm tất cả node con cần xóa
    //   this.listToDelete = [];
    //   this.listToDelete.push(
    //     this.planTargets.find((x) => x.id == planTargetId)
    //   );
    //   this.submitDelete_search(planTargetId);

    //   // Kiễm tra xem có node con nào đã nhập dữ liệu hay không
    //   for (let i = 0; i < this.listToDelete.length; ++i) {
    //     const result = <ApiReturnModel>(
    //       await this.valueTargetService
    //         .search('', '', '', '', '', this.listToDelete[i].id, '')
    //         .toPromise()
    //     );
    //     if (result.code == 0) {
    //       if (result.data.length > 0) {
    //         //this.toast.error("Chỉ tiêu: \"" + this.listToDelete[i].name + "\" đã nhập dữ liệu báo cáo. Không thể xóa.");
    //         this.toast.error(
    //           'Đã nhập dữ liệu báo cáo cho chỉ tiêu. Không thể xóa.'
    //         );
    //         this.confirmDeleteModal.close();
    //         return;
    //       }
    //     } else {
    //       this.toast.error(result.message);
    //       this.confirmDeleteModal.close();
    //       return;
    //     }
    //   }

    //   // Tiến hành xóa
    //   let hasError: boolean = false;
    //   for (let i = 0; i < this.listToDelete.length; ++i) {
    //     const planTarget: PlanTargetModel = this.listToDelete[i];
    //     const result = <ApiReturnModel>(
    //       await this.planTargetService.delete(planTarget.id).toPromise()
    //     );
    //     if (result.code == 0) {
    //     } else {
    //       hasError = true;
    //       this.toast.error(result.message);
    //     }
    //   }

    //   if (!hasError) {
    //     this.toast.success(this.translate.instant('delete-success'));
    //   }

    //   this.loadNodes(true);
    // } catch (error) {
    //   this.toast.error(error.message);
    // }

    // this.confirmDeleteModal.close();
  }

  submitDelete_search(targetid: string) {
    this.planTargets.forEach((x) => {
      if (x.parentId == targetid) {
        this.listToDelete.push(x);
        this.submitDelete_search(x.id);
      }
    });
  }
}
