import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SearchService } from '@app/pages/maps/data-management-ol/shared/services/search.service';
import { ObjField } from '@app/pages/report-form/shared/models/bp.model';
import { ComponentFilterType } from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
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
  @Input() filterCondition: any;
  @Input() listObjField: ObjectFieldModel[];

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  page = 1;
  pageSize = 10;
  sortBy = 'createdAt';
  sortOrder = 'asc';
  totalRecords = 0;
  listData: any = [];
  title = '';
  subTitle = '';
  searchKey = '';

  objClassCode: string;
  objClassSubCode: string;
  listShowingObjFieldCode: string[] = [];
  fromDateString: string;
  toDateString: string;

  //#endregion

  //#region Constructor

  constructor(
    private _searchService: SearchService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _layerListService: LayerListService,
    private _decimalPipe: DecimalPipe,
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
    if (!this.objClassCode) return;

    this._searchService
      .searchListPagingFromTo(
        this.objClassCode,
        this.objClassSubCode,
        this.page,
        this.sortOrder,
        this.sortBy,
        this.fromDateString,
        this.toDateString,
        this.searchKey
      )
      .subscribe(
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
        }
      );
  }

  private _getListObjectField() {
    if (!this.objClassCode) return;

    this._layerListService
      .getLayerFieldsWithSearch(this.objClassCode, this.objClassSubCode, '')
      .subscribe(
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
        }
      );
  }

  //#endregion

  //#region Method

  renderDisplayValue(objField, rowData) {
    const dataType = objField.dataType;
    const objFieldCode = Basic.lowercaseFirstLetter(objField?.code);
    const data = rowData?.[objFieldCode];

    if (!data) return;

    if (typeof data === 'object' || dataType.toLowerCase() === 'objtype') {
      return data?.name;
    }

    return this._basicService.renderDisplayValue(dataType, data);
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  //#endregion
}
