import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LetterService } from '@app/core/services/letter/letter.service';
import { LetterModalAssignCompleteComponent } from '@app/pages/letter-management/reused/modal-assign-complete/modal-assign-complete.component';
import { ModalAssignFinishComponent } from '@app/pages/letter-management/reused/modal-assign-finish/modal-assign-finish.component';
import { LetterModalAssignComponent } from '@app/pages/letter-management/reused/modal-assign/modal-assign.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-table-business-process',
  templateUrl: './table-business-process.component.html',
  styleUrls: ['./table-business-process.component.scss']
})
export class TableBusinessProcessComponent implements OnInit {

  //#region Input, Output

  @ViewChild(ConfirmModalComponent) rejectModal;
  @ViewChild(LetterModalAssignComponent)
  assignModal: LetterModalAssignComponent;
  @ViewChild(ModalAssignFinishComponent)
  assignFinishModal: ModalAssignFinishComponent;
  @ViewChild(LetterModalAssignCompleteComponent)
  assignCompleteModal: LetterModalAssignCompleteComponent;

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
  objClassCode: string = 'PBLetter';
  objClassSubCode: string = '';
  assignees: any[] = [];
  listPBLetterDocProcStep: any[] = [];
  totalPBLetterDocProcSteps: number = 0;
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
    private _letterService: LetterService,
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
    const PBLetterDocProcStepId = item?.id;
    const PBLetterId = item?.letter?.id;
    this._routerService.navigate(
      [
        currentUrl,
        'document-management',
        PBLetterDocProcStepId,
        PBLetterId,
      ],
      {
        queryParams: {
          isAssigned: this.currentTab !== 'unassigned',
        },
      }
    );
  }

  handleOpenAssignModal($event, nextProcStepLink, item) {
    this._getPBLetterProcStepLink(nextProcStepLink, item);
  }
  handleOpenAssignFinishModal($event, nextProcStepLink, item) {
    this._getPBLetterProcStepLinkFinish(nextProcStepLink, item);
  }

  handleAssign($event) {
    const data = $event;
    if (!data) return;
    this._assign(data);
  }

  handleAssignComplete($event) {
    const data = $event;
    if (!data) return;

    if (data.LetterId) {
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

  private _getPBLetterProcStepLink(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._letterService
      .getPBLetterProcStepLink(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const procStepLink = result.data;

            const assignLetters = [
              {
                LetterId: item?.letter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!procStepLink?.source || !procStepLink?.target) {
              this.assignCompleteModal.open(nextProcStepLink?.name, assignLetters);
              return;
            }

            const procStepId = procStepLink?.target?.id;
            this._getPBLetterProcStep(
              procStepId,
              nextProcStepLink,
              item,
              assignLetters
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
  private _getPBLetterProcStepLinkFinish(nextProcStepLink, item) {
    const nextProcStepLinkId = nextProcStepLink?.id;
    if (!nextProcStepLinkId) return;

    this._letterService
      .getPBLetterProcStepLink(nextProcStepLinkId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const procStepLink = result.data;

            const assignLetters = [
              {
                LetterId: item?.letter?.id,
                nextProcStepLinkId: nextProcStepLinkId,
              },
            ];

            if (!procStepLink?.source || !procStepLink?.target) {
              this.assignCompleteModal.open(nextProcStepLink?.name, assignLetters);
              return;
            }

            const procStepId = procStepLink?.target?.id;
            this._getPBLetterProcStepFinish(
              procStepId,
              nextProcStepLink,
              item,
              assignLetters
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

  private _getPBLetterProcStep(
    procStepId,
    nextProcStepLink,
    item,
    assignLetters
  ) {
    this._letterService.getPBLetterProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'LTR_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignLetters,
              isLatest
            );
            return;
          }

          this._getAssigneePBLetterDocProcStep(
            nextProcStepLink,
            item,
            assignLetters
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
  private _getPBLetterProcStepFinish(
    procStepId,
    nextProcStepLink,
    item,
    assignLetters
  ) {
    this._letterService.getPBLetterProcStep(procStepId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const procStep = result.data;
          const baseStep = procStep?.baseStep;
          const isLatest = baseStep?.code === 'LTR_DONE';

          if (isLatest) {
            this.assignCompleteModal.open(
              nextProcStepLink?.name,
              assignLetters,
              isLatest
            );
            return;
          }

          this._getAssigneePBLetterDocProcStepFinish(
            nextProcStepLink,
            item,
            assignLetters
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

  private _getAssigneePBLetterDocProcStep(
    nextProcStepLink,
    item,
    assignLetters
  ) {
    this._letterService
      .getAssigneePBLetterDocProcStep(nextProcStepLink?.id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.assignees = result.data;

            this.assignModal.open(
              nextProcStepLink?.name,
              assignLetters,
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
  private _getAssigneePBLetterDocProcStepFinish(
    nextProcStepLink,
    item,
    assignLetters
  ) {
    this._letterService
    this._letterService
    .getListPagingPBLetterDocProcStep(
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
              assignLetters,
              item,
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
    this._letterService
      .getListPagingPBLetterDocProcStep(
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
            if (data.content) this.listPBLetterDocProcStep = data.content;
            this.totalPBLetterDocProcSteps = data.totalElements;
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
    this._letterService.assignPBLetterDocProcStep(data).subscribe(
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
    this._letterService.acceptPBLetterDocProcStep(data).subscribe(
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
    let desiredFields = ['Name', 'ReceivedDatetime', 'CreatedDate', 'ContentSummary'];
    return Basic.filterObjFields(this.objFields,desiredFields);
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
