import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ViolationLetterModalAssignCompleteComponent } from '@app/pages/violation-management/reused/modal-assign-complete/modal-assign-complete.component';
import { ModalAssignFinishComponent } from '@app/pages/violation-management/reused/modal-assign-finish/modal-assign-finish.component';
import { ViolationLetterModalAssignComponent } from '@app/pages/violation-management/reused/modal-assign/modal-assign.component';
import { ViolationService } from '@app/pages/violation-management/shared/services/violation.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-table-business-process',
  templateUrl: './table-business-process.component.html',
  styleUrls: ['./table-business-process.component.scss'],
})
export class TableBusinessProcessComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) rejectModal;
  @ViewChild(ViolationLetterModalAssignComponent)
  assignModal: ViolationLetterModalAssignComponent;
  @ViewChild(ModalAssignFinishComponent)
  assignFinishModal: ModalAssignFinishComponent;
  @ViewChild(ViolationLetterModalAssignCompleteComponent)
  assignCompleteModal: ViolationLetterModalAssignCompleteComponent;

  @Input() itemTemplate: TemplateRef<any>;
  @Input() currBaseStepCode: string;
  @Input() prevBaseStepCode: string;
  @Input() currentTab: string = 'unassigned';
  @Input() showForwardButton: boolean;
  @Input() showForwardFinishButton: boolean;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  objFields: any[] = [];
  objClassCode: string = 'HAV_Violations';
  objClassSubCode: string = '';
  assignees: any[] = [];
  listAdmstrViolationPBDocProcStep: any[] = [];
  totalAdmstrViolationPBDocProcSteps: number = 0;
  userId: string;
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'code';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _violationService: ViolationService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
    this.changeUrl();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
    this.changeUrl();
  }

  handleGoToDetailPage(item) {
    const currentUrl = this._routerService.url?.split('?')?.[0];
    const AdmstrViolationPBDocProcStepId = item?.id;
    const AdmstrViolationPBId = item?.violation?.id;
    this._routerService.navigate(
      [currentUrl, 'document-management', AdmstrViolationPBDocProcStepId, AdmstrViolationPBId],
      {
        queryParams: {
          isAssigned: this.currentTab !== 'unassigned',
          currentTab: this.currentTab,
        },
      }
    );
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getAdmstrViolationPBProcStepLink(nextProcStepLink, item);
  }

  handleAssign($event) {
    const data = $event;
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.ViolationId) {
      this._accept(data);
      return;
    }

    this._assign(data);
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._loadData();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _getAdmstrViolationPBProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.nextAdmstrViolationProcStepLinks[0].id;
    if (!nextProcStepLinkId) return;

    this._violationService.getAdmstrViolationPBProcStepLink(nextProcStepLinkId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStepLink = result.data;

          const AssignHandleViolations = [
            {
              ViolationId: nextProcStepLink?.violation?.id,
              nextProcStepLinkId: nextProcStepLinkId,
            },
          ];

          if (!procStepLink?.source || !procStepLink?.target) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations
            );
            return;
          }

          const procStepId = procStepLink?.target?.id;
          this._getAdmstrViolationPBProcStep(
            procStepId,
            nextProcStepLink,
            item,
            AssignHandleViolations
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getAdmstrViolationPBProcStep(
    procStepId,
    nextProcStepLink,
    item,
    AssignHandleViolations
  ) {
    this._violationService.getAdmstrViolationPBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'LTR_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              isLatest
            );
            return;
          }

          this._getAssigneeAdmstrViolationPBDocProcStep(
            nextProcStepLink,
            item,
            AssignHandleViolations
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }
  private _getAdmstrViolationPBProcStepFinish(
    procStepId,
    nextProcStepLink,
    item,
    AssignHandleViolations
  ) {
    this._violationService.getAdmstrViolationPBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'LTR_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              isLatest
            );
            return;
          }

          this._getAssigneeAdmstrViolationPBDocProcStepFinish(
            nextProcStepLink,
            item,
            AssignHandleViolations
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getAssigneeAdmstrViolationPBDocProcStep(
    nextProcStepLink,
    item,
    AssignHandleViolations
  ) {
    this._violationService
      .getAssigneeAdmstrViolationPBDocProcStep(nextProcStepLink?.nextAdmstrViolationProcStepLinks[0]?.id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;

            this.assignModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              item,
              this.assignees
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }
  private _getAssigneeAdmstrViolationPBDocProcStepFinish(
    nextProcStepLink,
    item,
    AssignHandleViolations
  ) {
    this._violationService
      .getListPagingAdmstrViolationPBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          isLatest: true,
          currBaseStepCode: this.currBaseStepCode,
          prevBaseStepCode: this.prevBaseStepCode,
          assigneeId: this.currBaseStepCode ? this.userId : null,
          assignerId: this.prevBaseStepCode ? this.userId : null,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignFinishModal.open(
              nextProcStepLink?.name,
              AssignHandleViolations,
              item
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadData() {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._violationService
      .getListPagingAdmstrViolationPBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          isLatest: true,
          currBaseStepCode: this.currBaseStepCode,
          prevBaseStepCode: this.prevBaseStepCode,
          assigneeId: this.currBaseStepCode ? this.userId : null,
          assignerId: this.prevBaseStepCode ? this.userId : null,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data;
            this.changeUrl();
            if (data.content) this.listAdmstrViolationPBDocProcStep = data.content;
            this.totalAdmstrViolationPBDocProcSteps = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _assign(data) {
    this._violationService.assignAdmstrViolationPBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
          this.assignFinishModal?.close();
          this.assignCompleteModal?.close();
          this._loadData();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _accept(data) {
    this._violationService.acceptAdmstrViolationPBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
          this.assignFinishModal?.close();
          this.assignCompleteModal?.close();
          this._loadData();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  refresh() {
    this._loadData();
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
