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
import { map, min } from 'rxjs/operators';
import annotationPlugin from 'chartjs-plugin-annotation';
import { PredictionModel } from '../Shared/Model/Prediction.Model';
import { Title } from '@angular/platform-browser';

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

  @Input() title: string;

  @Input() set datarevenues(value: PredictionModel[]) {
    this._datarevenues = value;
    this.rebuildChartsIfReady();
  }
  get datarevenues() {
    return this._datarevenues;
  }
  @Input() set data(value: PredictionModel[]) {
    this._data = value;
    this.rebuildChartsIfReady();
  }
  get data() {
    return this._data;
  }
private rebuildChartsIfReady() {
  if (this._data && this._datarevenues) {
    this.prepareCharts(this._data, this._datarevenues);
    this.chart?.refresh();          // vẽ lại
  }
}
  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _data: PredictionModel[]| null = null;;
  private _datarevenues: PredictionModel[]| null = null;;
  chartNumberData: any;      // dữ liệu cho biểu đồ cột (Number)
  chartRevenueData: any;     // dữ liệu cho biểu đồ đường (Revenue)
  chartNumberOpts: any;
  chartRevenueOpts: any;

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _valueTargetService: ValueTargetService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.prepareCharts(this._data, this._datarevenues);
  }
  prepareCharts(raw1: any[], raw2: any[]){
  // ép chuỗi -> số, và nhóm theo model
  const byModel1 = raw1.reduce((acc, cur) => {
    const modelKey = cur.model;                         // 'Number' | 'Revenue'
    const val = Number(cur.predictedValue);             // ép chuỗi sang số

    acc[modelKey] = acc[modelKey] || [];
    acc[modelKey].push({ ...cur, predictedValue: val });
    return acc;
  }, {} as Record<string, any[]>);

  // ép chuỗi -> số, và nhóm theo model
  const byModel2 = raw2.reduce((acc, cur) => {
    const modelKey = cur.model;                         // 'Number' | 'Revenue'
    const val = Number(cur.predictedValue);             // ép chuỗi sang số

    acc[modelKey] = acc[modelKey] || [];
    acc[modelKey].push({ ...cur, predictedValue: val });
    return acc;
  }, {} as Record<string, any[]>);

  const numberData   = (byModel1.Number   ?? []).sort((a, b) => +a.year - +b.year);
  const revenueData  = (byModel2.Revenue  ?? []).sort((a, b) => +a.year - +b.year);
  // === TẠO BIỂU ĐỒ CỘT (Number) ===
  this.chartNumberData = this.buildDataset(numberData, {
    actualColor: '#22c55e',
    forecastColor: '#f97316',
    labelActual: 'Số DN (thực tế)',
    labelFcst: 'Số DN (dự báo)'
  });

  // === TẠO BIỂU ĐỒ ĐƯỜNG (Revenue) ===
  this.chartRevenueData = this.buildDataset(revenueData, {
    type: 'line',
    actualColor: '#3b82f6',
    forecastColor: '#f97316',
    labelActual: 'Doanh thu (thực tế)',
    labelFcst: 'Doanh thu (dự báo)',
    bgActual  : 'rgba(59,130,246,0.1)',
    bgFcst    : 'rgba(251,146,60,0.1)'
  });

  // Option chung cho cả hai
  this.chartNumberOpts = this.baseOpts('Số lượng DN');
  this.chartRevenueOpts = this.baseOpts('Tỷ VNĐ');
}

/* ---------- Helpers ---------- */
buildDataset(arr, cfg) {
  const years  = arr.map(x => x.year);
  const actual = arr.map(x => x.isPrediction ? null : x.predictedValue);
  const fcst   = arr.map(x => x.isPrediction ? x.predictedValue : null);
  return {
    labels: years,
    datasets: [
      {
        label: cfg.labelActual,
        data: actual,
        type: cfg.type ?? 'bar',
        backgroundColor: cfg.actualColor,
        borderColor: cfg.actualColor,
        fill: cfg.type === 'line',
        spanGaps: true,
        ...(cfg.bgActual && { backgroundColor: cfg.bgActual })
      },
      {
        label: cfg.labelFcst,
        data: fcst,
        type: cfg.type ?? 'bar',
        backgroundColor: cfg.forecastColor,
        borderColor: cfg.forecastColor,
        borderDash: [6, 6],
        fill: cfg.type === 'line',
        spanGaps: true,
        ...(cfg.bgFcst && { backgroundColor: cfg.bgFcst })
      }
    ]
  };
}

baseOpts(yLabel: string) {
  return {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: `Đơn vị: ${yLabel}`,   // ← hiện ngay trên chart
        font: { size: 14 }
      },
      legend: { display: true }
    },
    scales: {
      y: { beginAtZero: true, min: 0, title: { display: false } },
      x: { title: { display: true, text: 'Năm' } }
    }
  };
}


}
