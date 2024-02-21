import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { MainService } from '@app/core/services/main/main.service';
import {
  ComponentDataSourceType,
  ComponentFilterType,
} from '@app/shared/enums/component-type.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { ToastrService } from 'ngx-toastr';
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;
  @Input() filterCondition: any;

  //#endregion

  //#region Constant

  private readonly _COMPONENT_DATASOURCE_TYPE = ComponentDataSourceType.Card;

  //#endregion

  //#region Variable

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
    private _dynamicService: DynamicService,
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

  private _getDetailObjField(id, objClass: ObjClassModel) {
    const api =
      objClass.type === ModelType.Dynamic
        ? this._dynamicService.getViewObjectFieldById(id, {
            objClassCode: objClass.code,
          })
        : this._mainService.getDetailObjField(id);

    api.subscribe(
      (response) => {
        const result = response as ApiReturnModel;
        const objField =
          result?.code == 0 ? (result.data as ObjectFieldModel) : null;

        if (!objField) return;

        const type =
          this.filterCondition?.type === ComponentFilterType.Date
            ? ComponentFilterType.Day
            : this.filterCondition?.type;
        const fromDate = this.filterCondition?.value?.[0];
        const toDate = this.filterCondition?.value?.[1];
        const refresh = this.filterCondition?.refresh ?? false;

        if (!type || !fromDate || !toDate) return;

        const fromDateString = this._datePipe.transform(fromDate, 'yyyy/MM/dd');
        const toDateString = this._datePipe.transform(toDate, 'yyyy/MM/dd');

        const filterCondition = {
          tableCode: objClass.codeOnDb,
          objClassType: objClass.type,
          objFieldCode: objField.code,
          objFieldName: objField.name,
          objFieldDataType: objField.dataType,
          filterType: type,
          fromDate: fromDateString,
          toDate: toDateString,
          componentType: this.data?.type?.code,
          refresh: refresh,
        };

        this._getCardDataSourcePostMethod(JSON.stringify(filterCondition));
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getDetailObjClass(id) {
    this._mainService.getDetailObjClass(id).subscribe(
      (response) => {
        const result = response as ApiReturnModel;
        const objClass =
          result?.code == 0 ? (result.data as ObjClassModel) : null;
        if (!objClass) return;

        const objFieldId = this.dataSource?.objFieldId;
        this._getDetailObjField(objFieldId, objClass);
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getCardDataSourcePostMethod(filterCondition) {
    this._dashboardService.getDataSourcePostMethod(filterCondition).subscribe(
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
      }
    );
  }

  private _getCardDataSource(
    objClassId,
    objFieldId,
    filterType,
    fromDate,
    toDate,
    refresh = false
  ) {
    this._dashboardService
      .getDataSource(
        objClassId,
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
        }
      );
  }

  //#endregion

  //#region Method

  //#endregion
}
