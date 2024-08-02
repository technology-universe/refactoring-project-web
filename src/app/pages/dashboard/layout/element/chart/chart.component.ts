import { DatePipe } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { MainService } from '@app/core/services/main/main.service';
import {
  ComponentDataSourceType,
  ComponentFilterType,
  ComponentModelType,
} from '@app/shared/enums/component-type.enum';
import { ComponentModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjClassModel } from '@app/shared/models/main.model';
import * as Chart from 'chart.js';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
})
export class ChartComponent implements OnInit {
  //#region Input, Output

  @ViewChild('myChart') chartHTMLCanvasElement: ElementRef<HTMLCanvasElement>;

  @Input() data: ComponentModel;
  @Input() loading: boolean;
  @Input() filterCondition: any;

  //#endregion

  //#region Constant

  private readonly _COMPONENT_DATASOURCE_TYPE = ComponentDataSourceType.Chart;
  private readonly _THEMES;
  private readonly _MAX_LENGTH_LABEL = 20;
  private readonly _COLORS = [
    '#0074D9',
    '#FF4136',
    '#2ECC40',
    '#FF851B',
    '#7FDBFF',
    '#B10DC9',
    '#FFDC00',
    '#001f3f',
    '#39CCCC',
    '#01FF70',
    '#85144b',
    '#F012BE',
    '#3D9970',
    '#111111',
    '#AAAAAA',
    '#DF00FF',
    '#0D9494',
    '#FFDDAA',
    '#FFFFEE',
    '#4D5D53',
    '#801818',
    '#4A9976',
    '#8FBABC',
    '#E48400',
    '#738678',
    '#8B5959',
    '#007474',
    '#645452',
    '#E52B50',
    '#000100',
    '#BB1111',
    '#0014A8',
    '#CC8899',
    '#003399',
    '#DEB887',
    '#42B3AE',
    '#B05923',
    '#E49B0F',
    '#AD4D8C',
    '#AA0022',
    '#9CC2BF',
  ];

  //#endregion

  //#region Variable
  
  loadingData = false;
  chart: Chart;
  ctx;
  dateRange: Date[];
  dataSource: any;

  //#endregion

  //#region Constructor

  constructor(
    private _dashboardService: DashboardService,
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _datePipe: DatePipe
  ) {
    const style = getComputedStyle(document.body);
    this._THEMES = {
      primary: style.getPropertyValue('--primary'),
      secondary: style.getPropertyValue('--secondary'),
      success: style.getPropertyValue('--success'),
      info: style.getPropertyValue('--info'),
      warning: style.getPropertyValue('--warning'),
      danger: style.getPropertyValue('--danger'),
      light: style.getPropertyValue('--light'),
      dark: style.getPropertyValue('--dark'),
    };
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.dataSource = this.data?.dataSource
      ? JSON.parse(this.data?.dataSource)
      : null;
    const objClassId = this.dataSource?.objClassId;

    const componentType = this.data?.type?.code;
    if (!componentType || !objClassId) return;
    this._getDetailObjClass(objClassId);
  }

  ngAfterViewInit(): void {
    this.ctx = this.chartHTMLCanvasElement.nativeElement.getContext('2d');
    if (!this.filterCondition) {
      const labels = ['Đối tượng 1', 'Đối tượng 2', 'Đối tượng 3'];
      const title = 'Dữ liệu (Mẫu)';
      const data = [5, 15, 10];
      this.renderChart(labels, title, data);
      return;
    }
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

          this._getChartDataSource(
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

  private _getChartDataSource(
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
            const label = data?.label;
            const listKeyValue = data?.data;

            const labels = listKeyValue.map((kv) => kv.key);
            const valueRange = listKeyValue.map((kv) => kv.value);
            this.renderChart(labels, label, valueRange);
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

  getDatesInRange(type, startDate, endDate) {
    const date = new Date(startDate.getTime());

    const dates = [];

    if (type === ComponentFilterType.Day)
      while (date <= endDate) {
        dates.push(new Date(date));
        date.setDate(date.getDate() + 1);
      }

    if (type === ComponentFilterType.Month)
      while (date <= endDate) {
        dates.push(new Date(date));
        date.setMonth(date.getMonth() + 1);
      }

    if (type === ComponentFilterType.Year)
      while (date <= endDate) {
        dates.push(new Date(date));
        date.setFullYear(date.getFullYear() + 1);
      }

    return dates;
  }

  renderChart(labels, title, data) {
    const theme = this._THEMES[this.data?.color?.code];
    if (this.data.type.code === ComponentModelType.LineChart) {
      this.chart = new Chart(this.ctx, {
        // The type of chart we want to create
        type: 'line',

        // The data for our dataset
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Tổng số',
              backgroundColor: theme ?? this._COLORS,
              borderColor: theme ?? this._COLORS,
              data: data,
            },
          ],
        },

        // Configuration options go here
        options: {
          scales: {
            xAxes: [
              {
                ticks: {
                  callback: (value, index, values) => {
                    const label = value?.toString();
                    const validLabel =
                      label?.length > this._MAX_LENGTH_LABEL
                        ? label?.slice(0, this._MAX_LENGTH_LABEL) + '...'
                        : label;
                    return validLabel;
                  },
                },
              },
            ],
            yAxes: [
              {
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
          },
        },
      });
    }

    if (this.data.type.code === ComponentModelType.BarChart) {
      this.chart = new Chart(this.ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Tổng số',
              data: data,
              borderWidth: 1,
              backgroundColor: theme ?? this._COLORS,
              borderColor: theme ?? this._COLORS,
            },
          ],
        },
        options: {
          scales: {
            xAxes: [
              {
                ticks: {
                  callback: (value, index, values) => {
                    const label = value?.toString();
                    const validLabel =
                      label?.length > this._MAX_LENGTH_LABEL
                        ? label?.slice(0, this._MAX_LENGTH_LABEL) + '...'
                        : label;
                    return validLabel;
                  },
                },
              },
            ],
            yAxes: [
              {
                ticks: {
                  beginAtZero: true,
                },
              },
            ],
          },
        },
      });
    }

    if (this.data.type.code === ComponentModelType.PieChart) {
      // For a pie chart
      const isDisplayLegend =
        (labels?.length < 10 &&
          Number(this.data.height.code) > 1 &&
          Number(this.data.width.code) > 1) ||
        (labels?.length < 20 &&
          Number(this.data.height.code) > 2 &&
          Number(this.data.width.code) > 2) ||
        (labels?.length < 30 &&
          Number(this.data.height.code) > 3 &&
          Number(this.data.width.code) > 3);
      this.chart = new Chart(this.ctx, {
        type: 'pie',
        data: {
          datasets: [
            {
              label: title,
              data: data,
              backgroundColor: this._COLORS,
              borderColor: this._COLORS,
            },
          ],
          labels: labels,
        },
        options: {
          legend: {
            display: isDisplayLegend,
            position: labels?.length > 10 ? 'bottom' : 'left',
            labels: {
              filter: (legendItem, data) => {
                const label = legendItem.text?.toString();
                const validLabel =
                  label?.length > this._MAX_LENGTH_LABEL
                    ? label?.slice(0, this._MAX_LENGTH_LABEL) + '...'
                    : label;
                legendItem.text = validLabel;
                return legendItem;
              },
            },
          },
        },
      });
    }
  }

  //#endregion
}
