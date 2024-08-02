import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SearchService } from '@app/pages/maps/data-management-ol/shared/services/search.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-grid',
  templateUrl: './grid.component.html',
  styleUrls: ['./grid.component.scss'],
})
export class GridComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;
  @Input() loading: boolean;
  @Input() filterCondition: any;
  @Input() listObjField: ObjectFieldModel[];

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable
  
  loadingData = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  page = 1;
  pageSize = 10;
  sortBy = 'createdAt';
  sortOrder = 'asc';
  totalRecords = 3;
  listData: any = Array(3)
    .fill(null)
    .map((x, i) => i + 1);
  title = '';
  subTitle = '';
  searchKey = '';

  objClassCode: string;
  objClassSubCode: string;
  objClassType: ModelType;
  listShowingObjFieldCode: string[] = [];
  fromDateString: string;
  toDateString: string;

  //#endregion

  //#region Constructor

  constructor(
    private _searchService: SearchService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _dynamicService: DynamicService,
    private _datePipe: DatePipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const dataSource = this.data?.dataSource
      ? JSON.parse(this.data?.dataSource)
      : null;
    this.objClassCode = dataSource?.objClassCode ?? '';
    this.objClassSubCode = dataSource?.objClassSubCode ?? '';
    this.objClassType = dataSource?.objClassType;
    this.listShowingObjFieldCode = dataSource?.listObjFieldCode ?? [];

    const fromDate = this.filterCondition?.value?.[0];
    const toDate = this.filterCondition?.value?.[1];

    this.fromDateString = this._datePipe.transform(fromDate, 'yyyy-MM-dd');
    this.toDateString = this._datePipe.transform(toDate, 'yyyy-MM-dd');

    this._getListObjectField();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event;
    this._loadData();
  }

  handleSearch($event) {
    this.searchKey = decodeURIComponent($event.search_string);
    this.page = 1;
    this._loadData();
  }

  //#endregion

  //#region Data

  private _loadData() {
    if (!this.objClassCode || !this.filterCondition) return;

    this.loadingData = true;
    const api =
      this.objClassType === ModelType.Dynamic
        ? this._dynamicService.getListPagingObject(
            this.page,
            this.pageSize,
            this.sortBy,
            this.sortOrder,
            this.objClassCode,
            this.objClassSubCode,
            '',
            this.searchKey,
            {
              fromDate: this.fromDateString ?? '',
              toDate: this.toDateString ?? '',
            }
          )
        : this._searchService.searchListPagingFromTo(
            this.objClassCode,
            this.objClassSubCode,
            this.page,
            this.sortOrder,
            this.sortBy,
            this.fromDateString ?? '',
            this.toDateString ?? '',
            this.searchKey
          );
    api.subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          const data = result.data as ListPagingModel;
          if (result.code == 0) {
            this.totalRecords = data.totalElements;
            this.listData = data.content;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.loadingData = false;
      }
    );
  }

  private _getListObjectField() {
    if (!this.objClassCode) return;

    this.loadingData = true;
    const api =
      this.objClassType === ModelType.Dynamic
        ? this._dynamicService.getListViewObjectField(
            'seqNum',
            'asc',
            this.objClassCode,
            'true',
            {
              noLoad: true,
            }
          )
        : this._layerListService.getLayerFieldsWithSearch(
            this.objClassCode,
            this.objClassSubCode,
            '',
            {
              noLoad: true,
            }
          );
    api.subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data as ObjectFieldModel[];
          this.listObjField = this.listObjField?.filter((objField) =>
            this.listShowingObjFieldCode?.includes(objField?.code)
          );

          this._loadData();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      },
      () => {
        this.loadingData = false;
      }
    );
  }

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  //#endregion
}
