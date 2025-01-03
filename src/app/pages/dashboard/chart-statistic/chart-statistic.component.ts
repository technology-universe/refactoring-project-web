import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { PlanModel } from '@app/pages/indicators/shared/models/plan.model';
import { TargetModel } from '@app/pages/indicators/shared/models/target.model';
import { TimeModel } from '@app/pages/indicators/shared/models/time.model';
import { ValueTargetService } from '@app/pages/indicators/shared/services/value-target.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ChartData, ChartOptions, ChartTooltipItem } from 'chart.js';
import { ToastrService } from 'ngx-toastr';
import { UIChart } from 'primeng/chart';
import { Dropdown } from 'primeng/dropdown';
import { Listbox } from 'primeng/listbox';
import { map } from 'rxjs/operators';
import annotationPlugin from 'chartjs-plugin-annotation';

@Component({
  selector: 'app-chart-statistic',
  templateUrl: './chart-statistic.component.html',
  styleUrls: ['./chart-statistic.component.scss'],
})
export class ChartStatisticComponent implements OnInit {
  //#region Input, Output

  @ViewChild(UIChart) chart: UIChart;
  @ViewChild(Dropdown) dropdown: Dropdown;
  @ViewChild(Listbox) listbox: Listbox;

  @Input() unitText: string;
  @Input() set planReportId(value: PlanModel) {
    this._planReportId = value;
    this.reportConfigs = [];
    this.reportConfig = undefined;
    this.targetConfigs = [];
    this.targetConfig = undefined;
    this.times = [];
    this.data = [];
    this.generateChartData();
    this.chart?.refresh();
    this._loadTime(value?.id);
  }
  get planReportId() {
    return this._planReportId;
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _planReportId: PlanModel;

  times: TimeModel[] = [];

  targetConfigs = [];
  targetConfig: any;

  reportConfigs: any[] = [];
  reportConfig: any;

  basicOptions: ChartOptions & { [key: string]: any };
  data: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _valueTargetService: ValueTargetService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const redLine =
      this.unitText === '%'
        ? {
            drawTime: 'afterDraw',
            id: 'a-line-1',
            type: 'line',
            mode: 'horizontal',
            scaleID: 'y-axis-0',
            value: '100',
            borderColor: 'red',
            borderWidth: 2,
            borderDash: [10, 10],
          }
        : {};
    this.basicOptions = {
      responsive: false,
      maintainAspectRatio: false,
      elements: {
        line: {
          tension: 0,
        },
      },
      legend: {
        labels: {
          fontColor: '#495057',
        },
      },
      scales: {
        xAxes: [
          {
            ticks: {
              fontColor: '#495057',
            },
          },
        ],
        yAxes: [
          {
            ticks: {
              fontColor: '#495057',
              beginAtZero: true,
            },
          },
        ],
      },
      title: {
        text: `Đơn vị (${this.unitText ?? ''})`,
        display: true,
        position: 'left',
      },
      tooltips: {
        callbacks: {
          label: function (tooltipItem: ChartTooltipItem, data: ChartData) {
            return tooltipItem.value;
          },
        },
      },
      plugins: { annotation: annotationPlugin },
      annotation: {
        drawTime: 'afterDatasetsDraw',
        events: ['click'],
        dblClickSpeed: 350,
        annotations: [redLine],
      },
      // spanGaps: true,
    };
    this.generateChartData();
  }

  //#endregion

  //#region Event

  handleTargetChange($event) {
    this.refreshChartData();
  }

  handleSelectTime($event) {
    this.refreshChartData();
  }

  //#endregion

  //#region Data

  private _loadTime(planId) {
    if (!planId) return;

    this._valueTargetService.getTimeList(planId).subscribe(
      async (res: ApiReturnModel) => {
        if (res.code == 0) {
          this.times = res.data.filter((x) => x.show == '1') as TimeModel[];

          const config = this.reportConfigs.find(
            (config) => config.key === this.planReportId.reportId
          );
          if (!config) return;

          for (const time of this.times) {
            const result = await this._loadTarget(planId, time, config);
            this.data = [...this.data, ...result];
          }

          this.refreshChartData();
        } else {
          this._toastrService.error(res.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _loadTarget(planId, time, config) {
    const timeId = time?.id;
    if (!planId || !timeId) return;

    return this._valueTargetService
      .getTargetList(planId, timeId)
      .pipe(
        map((res: ApiReturnModel) => {
          this.targetConfigs = res.data as TargetModel[];
          this.targetConfig = this.targetConfigs?.[0];
          const targetConfig = this.targetConfigs?.map((item) => {
            return {
              target: item,
              time: time,
              data: config.datasets?.map((dataset) => ({
                key: dataset.key,
                value: Number(item?.[dataset.key]),
              })),
            };
          });
          return targetConfig;
        })
      )
      .toPromise();
  }

  //#endregion

  //#region Method

  getTimeList() {
    const result = this.data
      ?.filter((item) => item.target.id === this.targetConfig?.id)
      ?.map((item) => item.time);
    return result;
  }

  refreshChartData() {
    const statisticData = this.data.filter(
      (item) =>
        this.times.some((time) => time === item.time) &&
        item.target.id === this.targetConfig?.id
    );
    this.reportConfig = this.reportConfigs.find(
      (reportConfig) => reportConfig.key === this.planReportId?.reportId
    );

    this.reportConfig.labels = statisticData?.map((item) => item?.time?.name);
    this.reportConfig.datasets.forEach((dataset) => {
      const flatData = statisticData
        ?.map((statisticItem) => statisticItem.data)
        ?.reduce((acc, cur) => [...acc, ...cur], []);
      const data = flatData
        ?.filter((data) => data.key === dataset.key)
        ?.map((data) => data.value);
      dataset.data = data;
    });

    this.chart?.refresh();
  }

  generateChartData() {
    this.reportConfigs = [
      {
        key: '1',
        labels: [],
        datasets: [
          {
            key: 'compare1',
            label: 'Tháng hiện tại so với tháng trước của năm báo cáo',
            data: [],
            fill: false,
            backgroundColor: '#42A5F5',
            // borderColor: '#42A5F5',
          },
          {
            key: 'compare2',
            label: 'Tháng hiện tại so với tháng cùng kỳ năm trước',
            data: [],
            fill: false,
            backgroundColor: '#FFA726',
            // borderColor: '#FFA726',
          },
          {
            key: 'compare3',
            label: 'Lũy kế đến tháng hiện tại so với lũy kế cùng kỳ năm trước',
            data: [],
            fill: false,
            backgroundColor: '#00bb7e',
            // borderColor: '#00bb7e',
          },
        ],
      },
      {
        key: '2',
        labels: [],
        datasets: [
          {
            key: 'compare1Amount',
            label: 'Ước tính tháng báo cáo so với thực hiện tháng trước',
            data: [],
            fill: false,
            backgroundColor: '#42A5F5',
            // borderColor: '#42A5F5',
          },
          {
            key: 'compare2Amount',
            label:
              'Ước tính tháng báo cáo so với thực hiện tháng cùng kỳ năm trước',
            data: [],
            fill: false,
            backgroundColor: '#FFA726',
            // borderColor: '#FFA726',
          },
          {
            key: 'compare3Amount',
            label:
              'Lũy kế đến cuối tháng báo cáo so với cộng dồn cùng kỳ năm trước',
            data: [],
            fill: false,
            backgroundColor: '#00bb7e',
            // borderColor: '#00bb7e',
          },
        ],
      },
      {
        key: '4',
        labels: [],
        datasets: [
          {
            key: 'data1Value',
            label: 'Thực hiện tháng trước',
            data: [],
            fill: false,
            backgroundColor: '#42A5F5',
            // borderColor: '#42A5F5',
          },
          {
            key: 'data2Value',
            label: 'Ước tính tháng báo cáo',
            data: [],
            fill: false,
            backgroundColor: '#FFA726',
            // borderColor: '#FFA726',
          },
          // {
          //   key: 'compare1',
          //   label: 'Ước tính tháng báo cáo so với thực hiện tháng trước',
          //   data: [],
          //   fill: false,
          //   borderColor: '#42A5F5',
          // },
          // {
          //   key: 'compare2',
          //   label:
          //     'Ước tính tháng báo cáo so với thực hiện tháng cùng kỳ năm trước',
          //   data: [],
          //   fill: false,
          //   borderColor: '#FFA726',
          // },
          // {
          //   key: 'compare3',
          //   label:
          //     'Cộng dồn từ đầu năm đến cuối tháng báo cáo so với cùng kỳ năm trước',
          //   data: [],
          //   fill: false,
          //   borderColor: '#00bb7e',
          // },
        ],
      },
<<<<<<< HEAD
=======
      {
        key: '7',
        labels: [],
        datasets: [
          {
            key: 'compare1',
            label: 'Kim ngạch USD',
            data: [],
            fill: false,
            backgroundColor: '#42A5F5',
          },
        ],
      },
      {
        key: '8',
        labels: [],
        datasets: [
          {
            key: 'compare1',
            label: 'Kim ngạch USD',
            data: [],
            fill: false,
            backgroundColor: '#42A5F5',
          },
        ],
      },
>>>>>>> eabcf4f4b82e08ec0fc77c434616741292b3ccc2
    ];
    this.reportConfig = this.reportConfigs.find(
      (reportConfig) => reportConfig.key === this.planReportId?.reportId
    );
  }

  //#endregion
}
