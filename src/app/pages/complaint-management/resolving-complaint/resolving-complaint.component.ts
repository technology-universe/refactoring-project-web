import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ComplaintModalAssignComponent } from '../reused/modal-assign/modal-assign.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ComplainType } from '@app/shared/enums/complain-type.enum';
import { ComplaintModalAssignByTypeComponent } from '../reused/modal-assign-by-type/modal-assign-by-type.component';
import { DetailComponent } from './detail/detail.component';

@Component({
  selector: 'app-resolving-complaint',
  templateUrl: './resolving-complaint.component.html',
  styleUrls: ['./resolving-complaint.component.scss'],
})
export class ResolvingComplaintComponent implements OnInit {
  //#region Input, Output

  @ViewChild(DetailComponent) detailModal: DetailComponent;
  @ViewChild(ComplaintModalAssignByTypeComponent)
  assignModal: ComplaintModalAssignByTypeComponent;

  //#endregion

  //#region Constant

  readonly ComplainType = ComplainType;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClassCode: string = 'ComplainLetter';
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
    private _translateService: TranslateService,
    private _layerListService: LayerListService,
    private _complaintService: ComplaintService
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
    this._getListPagingComplainLetter();
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._getListPagingComplainLetter();
  }

  handleOpenDetailModal($event, data) {
    const id = data?.id;
    if (!id) return;
    this.detailModal.open(this.objFields, id);
  }

  handleSubmit($event) {
    const data = $event.data;
    const type = $event.type;
    if (!data || !type) return;
    if (type === ComplainType.Confirmed) {
      this._confirmed(data);
      return;
    }
    if (type === ComplainType.Unverified) {
      this._unverified(data);
      return;
    }
  }

  handleOpenAssignModal($event, item, type: ComplainType) {
    if (!item) return;

    const title =
      type === ComplainType.Confirmed
        ? 'complaint_management-resolving_complaint-confirmed_modal-title'
        : 'complaint_management-resolving_complaint-unverified_modal-title';
    const content =
      type === ComplainType.Confirmed
        ? 'complaint_management-resolving_complaint-confirmed_modal-content'
        : 'complaint_management-resolving_complaint-unverified_modal-content';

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
            this._getListPagingComplainLetter();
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

  private _getListPagingComplainLetter() {
    this._complaintService
      .getListPagingComplainLetter(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        {
          isLatest: true,
          assigneeId: this.userId,
          status: 6,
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
    this._complaintService.confirmedComplainPBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListPagingComplainLetter();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.assignModal.close();
      }
    );
  }

  private _unverified(data) {
    this._complaintService.unverifiedComplainPBDocProcStep(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListPagingComplainLetter();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.assignModal.close();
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

  //#endregion
}
