import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { UIChart } from 'primeng/chart';
import { Dropdown } from 'primeng/dropdown';
import { Listbox } from 'primeng/listbox';
import { ToastrService } from 'ngx-toastr';
import { PredictionModel } from '../Shared/Model/Prediction.Model';
import { RpaTrendingService } from '../Shared/Services/rpa-trending.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Component({
  selector: 'app-chart-statistic',
  templateUrl: './chart-statistic.component.html',
  styleUrls: ['./chart-statistic.component.scss'],
})
export class ChartStatisticComponent implements OnInit {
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

  private _data: PredictionModel[] | null = null;
  private _datarevenues: PredictionModel[] | null = null;

  chartNumberData: any;
  chartRevenueData: any;
  chartNumberOpts: any;
  chartRevenueOpts: any;
  lastedDate1: string;
  lastedDate2: string;

  constructor(
    private _toastrService: ToastrService,
    private _rpaTrendingService: RpaTrendingService
  ) {}

  ngOnInit(): void {
    this.prepareCharts(this._data, this._datarevenues);
  }

  private rebuildChartsIfReady() {
    if (this._data && this._datarevenues) {
      this.prepareCharts(this._data, this._datarevenues);
      this.chart?.refresh();
    }
  }
  // Helper lấy ngày mới nhất trong mảng dự đoán
  getLatestPredictionDate(data: PredictionModel[]): string | null {
    const predictionDates = data
      .filter(item => item.isPrediction)
      .map(item => new Date(item.createdOn));

    if (predictionDates.length === 0) return null;
    console.log(predictionDates);
    const latestDate = new Date(Math.max(...predictionDates.map(d => d.getTime())));
    return latestDate.toLocaleDateString('vi-VN'); // ví dụ: 16/06/2025
  }

  prepareCharts(raw1: any[], raw2: any[]) {
    const byModel1 = raw1.reduce((acc, cur) => {
      const key = cur.model;
      const val = Number(cur.predictedValue);
      acc[key] = acc[key] || [];
      acc[key].push({ ...cur, predictedValue: val });
      return acc;
    }, {} as Record<string, any[]>);

    const byModel2 = raw2.reduce((acc, cur) => {
      const key = cur.model;
      const val = Number(cur.predictedValue);
      acc[key] = acc[key] || [];
      acc[key].push({ ...cur, predictedValue: val });
      return acc;
    }, {} as Record<string, any[]>);

    const numberData = (byModel1.Number ?? []).sort((a, b) => +a.year - +b.year);
    const revenueData = (byModel2.Revenue ?? []).sort((a, b) => +a.year - +b.year);
    this.lastedDate1 = this.getLatestPredictionDate(numberData) || '';
    this.lastedDate2 = this.getLatestPredictionDate(revenueData) || '';

    this.chartNumberData = this.buildDataset(numberData, {
      actualColor: '#22c55e',
      forecastColor: '#f97316',
      labelActual: 'Số DN (thực tế)',
      labelFcst: 'Số DN (dự báo)'
    });

    this.chartRevenueData = this.buildDataset(revenueData, {
      actualColor: '#3b82f6',
      forecastColor: '#f97316',
      labelActual: 'Doanh thu (thực tế)',
      labelFcst: 'Doanh thu (dự báo)'
    });

    this.chartNumberOpts = this.baseOpts('Số lượng DN');
    this.chartRevenueOpts = this.baseOpts('Tỷ đồng');
  }

  buildDataset(arr, cfg) {
    const years = arr.map(x => x.year);
    const actual = arr.map(x => x.isPrediction ? null : x.predictedValue);
    const fcst = arr.map(x => x.isPrediction ? x.predictedValue : null);
    const fullLine = arr.map(x => x.predictedValue);

    return {
      labels: years,
      datasets: [
        {
          label: cfg.labelActual,
          data: actual,
          type: 'bar',
          backgroundColor: cfg.actualColor,
          borderColor: cfg.actualColor,
          categoryPercentage: 0.8,
          barPercentage: 0.7
        },
        {
          label: cfg.labelFcst,
          data: fcst,
          type: 'bar',
          backgroundColor: cfg.forecastColor,
          borderColor: cfg.forecastColor,
          borderDash: [6, 6],
          categoryPercentage: 0.8,
          barPercentage: 0.7
        },
        {
          label: 'Xu hướng tổng thể',
          data: fullLine,
          type: 'line',
          fill: false,
          borderColor: '#0d47a1',
          borderWidth: 2,
          pointBackgroundColor: '#0d47a1',
          pointRadius: 0,
          pointHoverRadius: 0,
          spanGaps: true,
          tension: 0.3
        }
      ]
    };
  }

  baseOpts(yLabel: string) {
    return {
      responsive: true,
      legend: { display: true },
      scales: {
        yAxes: [{
          ticks: { beginAtZero: true },
          scaleLabel: {
            display: true,
            labelString: yLabel
          }
        }],
        xAxes: [{
          type: 'category',
          offset: true,
          gridLines: { display: false },
          ticks: {
            autoSkip: false
          },
          scaleLabel: {
            display: true,
            labelString: 'Năm'
          }
        }]
      }
    };
  }

  onPredict(flag: string) {
    const objClassName = this.title?.toLowerCase();
    const codeMap1 = {
      'chợ': 'Market',
      'siêu thị': 'Supermarket',
      'cửa hàng xăng dầu': 'PetrolStation'
    };
    const codeMap2 = {
      'chợ': 'MarketRevenue',
      'siêu thị': 'SupermarketRevenue',
      'cửa hàng xăng dầu': 'PetrolStationTotalCons'
    };
    const classCode = flag === 'Number' ? codeMap1[objClassName] : codeMap2[objClassName];
    if (!classCode) {
      this._toastrService.warning('Không xác định được lớp dữ liệu!');
      return;
    }

    const model = new PredictionModel();
    model.objclassCode = classCode;
    model.year = '2020';
    model.period = '10';

    this._rpaTrendingService.predict(model).subscribe((res: ApiReturnModel) => {
      if (res.code === 0) {
        this._toastrService.success(`Đã dự đoán lại dữ liệu cho ${objClassName}`);
        if (flag === 'Number') {
          this._data = res.data as PredictionModel[];
        } else {
          this._datarevenues = res.data as PredictionModel[];
        }
        this.prepareCharts(this._data, this._datarevenues);
      } else {
        this._toastrService.error(res.message);
      }
    });
  }
}
