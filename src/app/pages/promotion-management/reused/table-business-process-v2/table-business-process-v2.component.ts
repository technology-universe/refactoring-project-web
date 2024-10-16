import {
  Component,
  ContentChild,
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
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { DenounceModalAssignComponent } from '@app/pages/denounce-management/reused/modal-assign/modal-assign.component';
import { DenounceModalAssignCompleteComponent } from '@app/pages/denounce-management/reused/modal-assign-complete/modal-assign-complete.component';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'table-business-process-v2',
  templateUrl: './table-business-process-v2.component.html',
  styleUrls: ['./table-business-process-v2.component.scss'],
})
export class TableBusinessProcessV2Component implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) rejectModal;
  @ViewChild(DenounceModalAssignComponent)
  assignModal: DenounceModalAssignComponent;
  @ViewChild(DenounceModalAssignCompleteComponent)
  assignCompleteModal: DenounceModalAssignCompleteComponent;

  @Input() itemTemplate: TemplateRef<any>;
  @Input() currBaseStepCode: string;
  @Input() prevBaseStepCode: string;
  @Input() currentTab: string = 'unassigned';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  objFields: any[] = [];
  objClassCode: string = 'DenounceLetter';
  objClassSubCode: string = '';
  assignees: any[] = [];
  listRecord: any[] = [];
  totalRecords: number = 0;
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
    private _denounceService: DenounceService,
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
    const DenouncePBDocProcStepId = item?.id;
    const DenounceLetterId = item?.denounceLetter?.id;
    this._routerService.navigate(
      [
        currentUrl,
        'document-management',
        DenouncePBDocProcStepId,
        DenounceLetterId,
      ],
      {
        queryParams: {
          isAssigned: this.currentTab !== 'unassigned',
        },
      }
    );
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getDenouncePBProcStepLink(nextProcStepLink, item);
  }

  handleAssign($event) {
    const data = $event;
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.documentId) {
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

  private _getDenouncePBProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._denounceService
      .getDenouncePBProcStepLink(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const procStepLink = result.data;

            const assignDocs = [
              {
                documentId: item?.denounceLetter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!procStepLink?.source || !procStepLink?.target) {
              this.assignCompleteModal.open(nextProcStepLink?.name, assignDocs);
              return;
            }

            const procStepId = procStepLink?.target?.id;
            this._getDenouncePBProcStep(
              procStepId,
              nextProcStepLink,
              item,
              assignDocs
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

  private _getDenouncePBProcStep(
    procStepId,
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._denounceService.getDenouncePBProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'DENOUNCE_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignDocs,
              isLatest
            );
            return;
          }

          this._getAssigneeDenouncePBDocProcStep(
            nextProcStepLink,
            item,
            assignDocs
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

  private _getAssigneeDenouncePBDocProcStep(
    nextProcStepLink,
    item,
    assignDocs
  ) {
    this._denounceService
      .getAssigneeDenouncePBDocProcStep(nextProcStepLink?.id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;

            this.assignModal.open(
              nextProcStepLink?.name,
              assignDocs,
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

  private _loadData() {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._denounceService
      .getListPagingDenouncePBDocProcStep(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          isLatest: true,
          currBaseStepCode: this.currBaseStepCode,
          prevBaseStepCode: this.prevBaseStepCode,
          assigneeId: this.userId,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data;
            this.changeUrl();
            if (data.content) this.listRecord = data.content;
            this.totalRecords = data.totalElements;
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
    this._denounceService.assignDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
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
    this._denounceService.acceptDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);

          this.assignModal?.close();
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
