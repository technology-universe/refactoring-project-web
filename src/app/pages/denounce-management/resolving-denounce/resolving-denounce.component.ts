
import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ModalDetailComponent } from '../reused/modal-detail/modal-detail.component';
import { DenounceModalAssignByTypeComponent } from '@app/pages/denounce-management/reused/modal-assign-by-type/modal-assign-by-type.component';
import { DenounceType } from '@app/shared/enums/denounce-type.enum';
import { DenounceService } from '@app/core/services/denounce/denounce.service';

@Component({
  selector: 'app-resolving-denounce',
  templateUrl: './resolving-denounce.component.html',
  styleUrls: ['./resolving-denounce.component.scss']
})
export class ResolvingDenounceComponent implements OnInit  {
  //#region Input, Output

  @ViewChild(ModalDetailComponent) detailModal: ModalDetailComponent;
  @ViewChild(DenounceModalAssignByTypeComponent)
  assignModal: DenounceModalAssignByTypeComponent;

  //#endregion

  //#region Constant

  readonly DenounceType = DenounceType;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'DenounceLetter';
  objClassSubCode: string = '';
  objFields: any[] = [];
  assignees: any[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  data: any[] = [];
  numOfPage: number = 0;
  searchKey: string = '';
  sortBy: string = 'createdAt';
  sortOrder: string = 'desc';
  userId: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private _routerService: Router,
    private _layerListService: LayerListService,
    private _denounceService: DenounceService
   ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sortOrder ? data.sortOrder : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this._getListPagingDenounceLetter();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingDenounceLetter();
  }

  handleGoToDetailPage($event, item) {
    const currentUrl = this._routerService.url?.split('?')?.[0];
    const denouncePBDocProcStepId = item?.id;
    const denounceLetterId = item?.id;
    this._routerService.navigate(
      [
        currentUrl,
        'document-management',
        denouncePBDocProcStepId,
        denounceLetterId,
      ],
      {
        queryParams: {
          isAssigned: true,
        },
      }
    );
  }

  handleSubmit($event) {
    const data = $event.data;
    const type = $event.type;
    if (!data || !type) return;
    if (type === DenounceType.Confirmed) {
      this._confirmed(data);
      return;
    }
    if (type === DenounceType.Unverified) {
      this._unverified(data);
      return;
    }
  }

  handleOpenAssignModal($event, item, type: DenounceType) {
    if (!item) return;

    const title =
      type === DenounceType.Confirmed
        ? 'denounce_management-resolving_denounce-confirmed_modal-title'
        : 'denounce_management-resolving_denounce-unverified_modal-title';
    const content =
      type === DenounceType.Confirmed
        ? 'denounce_management-resolving_denounce-confirmed_modal-content'
        : 'denounce_management-resolving_denounce-unverified_modal-content';

    this.assignModal.open(title, content, item, type);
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
            this._getListPagingDenounceLetter();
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

  private _getListPagingDenounceLetter() {
    this._denounceService
      .getListPagingDenounceLetter(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          isLatest: true,
          assigneeId: this.userId,
          status: 5,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data.content;
            this.numOfPage = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  private _confirmed(data) {
    this._denounceService.confirmedDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this.assignModal.close();
          this._getListPagingDenounceLetter();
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

  private _unverified(data) {
    this._denounceService.unverifiedDenouncePBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this.assignModal.close();
          this._getListPagingDenounceLetter();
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
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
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
