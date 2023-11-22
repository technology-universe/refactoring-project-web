import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TermsUserLogsService } from '@app/core/services/terms-privacy-policy/terms-user-logs.service';
import { DatePipe } from '@angular/common';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import '@app/core/extensions/string-extension';
import { Router } from '@angular/router';

@Component({
  selector: 'list-privacy-policy',
  templateUrl: './list-privacy-policy.component.html',
  styleUrls: ['./list-privacy-policy.component.scss'],
})
export class ListPrivacyPolicyComponent implements OnInit {
  //#region Input, Output

  @Input() config: any;

  @Input() set listObjField(value: ObjectFieldModel[]) {
    this._listObjField = value;
  }
  get listObjField(): ObjectFieldModel[] {
    return this._listObjField;
  }
  @Input() set userId(value: string) {
    this._userId = value;
    if (!value) return;
    this._getListTermsUserLog();
  }
  get userId(): string {
    return this._userId;
  }

  @Output() onViewModal = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _listObjField: ObjectFieldModel[];
  private _userId: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //pagination & search & sort
  pageIndex: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  fromDate: any;
  toDate: any;

  data: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _routerService: Router,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _termsUserLog: TermsUserLogsService,
    private _basicService: BasicService,
    private _datePipe: DatePipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.pageIndex = this.config?.pageIndex ?? this.pageIndex;
    this.pageSize = this.config?.pageSize ?? this.pageSize;
    this.searchKey = this.config?.searchKey ?? this.searchKey;
    this.sort = this.config?.sort ?? this.sort;
    this.sortBy = this.config?.sortBy ?? this.sortBy;
    this.fromDate = this.config?.fromDate ?? this.fromDate;
    this.toDate = this.config?.toDate ?? this.toDate;
    this._getListTermsUserLog();
  }

  ngOnDestroy() {
    this.config.pageIndex = this.pageIndex;
    this.config.pageSize = this.pageSize;
    this.config.searchKey = this.searchKey;
    this.config.sort = this.sort;
    this.config.sortBy = this.sortBy;
    this.config.fromDate = this.fromDate;
    this.config.toDate = this.toDate;
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.pageIndex = $event as number;
    this._getListTermsUserLog();
  }

  handleSearch($event) {
    this.pageIndex = 1;
    this.searchKey = $event.search_string;
    this._getListTermsUserLog();
  }

  handleDateSelect($event) {
    this._getListTermsUserLog();
  }

  handleViewPrivacyPolicy($event) {
    const privacyPolicy = $event.privacyPolicy;
    if (!privacyPolicy) return;
    
    this.onViewModal.emit({
      data: privacyPolicy,
      modalType: 1,
      modalHeader: 'Chính sách bảo mật'
    });
  }

  //#endregion

  //#region Data

  private _getListTermsUserLog() {
    if (!this.userId || !this.config) return;

    let validFromDateParam = '';
    let validToDateParam = '';

    if (this.fromDate && this.toDate) {
      const validFromDate = new Date(
        this.fromDate.year,
        this.fromDate.month - 1,
        this.fromDate.day
      );
      const validToDate = new Date(
        this.toDate.year,
        this.toDate.month - 1,
        this.toDate.day
      );
      validFromDateParam = this._datePipe.transform(
        validFromDate,
        'yyyy-MM-dd'
      );
      validToDateParam = this._datePipe.transform(validToDate, 'yyyy-MM-dd');
    }

    this._termsUserLog
      .getListPaging(
        this.userId,
        this.pageIndex,
        this.pageSize,
        this.sort,
        this.sortBy,
        this.searchKey,
        validFromDateParam,
        validToDateParam
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.data = data.content;
            // ?.filter((element) => element.privacyPolicy)
            // ?.map((element) => element.privacyPolicy);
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
    return this.pageSize * (this.pageIndex - 1) + (index + 1);
  }

  renderDisplayValue(objField, item) {
    const data = item?.[objField?.code?.toLowerFirstLetter()];
    if (!data) return;

    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  //#endregion
}
