import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { MainService } from '@app/core/services/main/main.service';
import {
  ComponentDataSourceType,
  ComponentFilterType,
} from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjClassModel } from '@app/shared/models/main.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;
  @Input() loading: boolean;
  @Input() filterCondition: any;

  //#endregion

  //#region Constant

  private readonly _COMPONENT_DATASOURCE_TYPE = ComponentDataSourceType.Card;

  //#endregion

  //#region Variable
  
  loadingData = false;
  label: string = '';
  value: number = 0;
  dataSource: any;

  //#endregion

  //#region Constructor

  constructor(
    private _dashboardService: DashboardService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _mainService: MainService,
    private _datePipe: DatePipe
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.label = this.data?.title;

    this.dataSource = this.data?.dataSource
      ? JSON.parse(this.data?.dataSource)
      : null;
    const objClassId = this.dataSource?.objClassId;

    const componentType = this.data?.type?.code;
    if (!componentType || !objClassId) return;
    this._getDetailObjClass(objClassId);
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  private _getDetailObjClass(id) {
    this.loadingData = true;
    this._mainService
      .getDetailObjClass(id, {
        noLoad: true,
      })
      .subscribe(
        (response) => {
          const result = response as ApiReturnModel;
          const objClass =
            result?.code == 0 ? (result.data as ObjClassModel) : null;
          if (!objClass) return;

          const type =
            this.filterCondition?.type === ComponentFilterType.Date
              ? ComponentFilterType.Day
              : this.filterCondition?.type;
          const fromDate = this.filterCondition?.value?.[0];
          const toDate = this.filterCondition?.value?.[1];
          const refresh = this.filterCondition?.refresh ?? false;

          if (!type || !fromDate || !toDate) return;

          const fromDateString = this._datePipe.transform(
            fromDate,
            'yyyy/MM/dd'
          );
          const toDateString = this._datePipe.transform(toDate, 'yyyy/MM/dd');

          this._getCardDataSource(
            id,
            objClass.type,
            this.dataSource.objFieldId,
            type,
            fromDateString,
            toDateString,
            refresh
          );
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.loadingData = false;
        }
      );
  }

  private _getCardDataSource(
    objClassId,
    objClassType,
    objFieldId,
    filterType,
    fromDate,
    toDate,
    refresh = false
  ) {
    this.loadingData = true;
    this._dashboardService
      .getDataSource(
        objClassId,
        objClassType,
        objFieldId,
        filterType,
        fromDate,
        toDate,
        this._COMPONENT_DATASOURCE_TYPE,
        refresh
      )
      .subscribe(
        async (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data;
            this.label = data?.label;
            this.value = data?.data?.[0]?.value ?? 0;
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

  //#endregion
}
