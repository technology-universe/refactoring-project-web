import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { inspectionReportApi, inspectionsByYear, inspectionsCountType } from '@app/pages/inspection-v2/shared/models/models';
import { StatisticService } from '@app/pages/inspection-v2/shared/services/statistic.service';
import { Chart, ChartOptions, ChartType } from 'chart.js';
import { Label } from 'ng2-charts';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

export const backGroundColor = [
  'rgba(255, 99, 132, 0.8)',
  'rgba(54, 162, 235, 0.8)',
  'rgba(255, 206, 86, 0.8)',
  'rgba(75, 192, 192, 0.8)',
  'rgba(153, 102, 255, 0.8)',
  'rgba(255, 159, 64, 0.8)',
  'rgb(169, 157, 12 , 0.8)',
  'rgb(167, 12 ,169 , 0.8)',
  'rgb(12, 162, 169 , 0.8)',
  'rgb(51, 169, 12 , 0.8)',
  'rgb(109, 96 ,7 , 0.8)',
  'rgb(93, 128, 25 , 0.8)',
  'rgb(57, 150, 142 , 0.8)',
  'rgb(26, 146, 74 , 0.8)',
  'rgb(38, 169, 208 , 0.8)'
]
export const borderColor = [
  'rgba(255,99,132,1)',
  'rgba(54, 162, 235, 1)',
  'rgba(255, 206, 86, 1)',
  'rgba(75, 192, 192, 1)',
  'rgba(153, 102, 255, 1)',
  'rgba(255, 159, 64, 1)',
  'rgb(169, 157, 12 ,1)',
  'rgb(167, 12, 169 ,1)',
  'rgb(12, 162, 169 ,1)',
  'rgb(51, 169, 12 ,1)',
  'rgb(109, 96, 7 ,1)',
  'rgb(93, 128, 25 ,1)',
  'rgb(57, 150, 142 ,1)',
  'rgb(26, 146, 74 ,1)',
  'rgb(38, 169, 208 ,1)'
]

@Component({
  selector: 'stats-tabs-chart-inspection',
  templateUrl: './tabs-chart-inspection.component.html',
  styleUrls: ['./tabs-chart-inspection.component.scss']
})

export class TabsChartInspectionComponent implements OnInit {

//#region Input, Output
@Input()
get data(): inspectionReportApi[] { return this._data; }
    set data(data: inspectionReportApi[]) {
      this.barChartLabels = [];
      this.dataChartGenerate = [];
        if (data != null) {
          this._data = data;
          this.generateCharData(this._data);
          this.loadDataChart();
        }
        else {
            this._data = null;
            this.chartValues = [];
        }
    }
//#endregion

 //#region variable
 private _data: inspectionReportApi[] = null;
 chartValues: inspectionsByYear[] = [];
 years: any[] = [];
 labelInspection: string[] = ["Thanh tra hành chính", "Thanh tra chuyên ngành"]
 dataChartGenerate = [];

 maxValue: number = 0;
 myCharts: any;
 @ViewChild('mychart') mychart: ElementRef;
 barChartLabels: Label[] = [];
 barChartOptions: ChartOptions = {
 responsive: true,
};
// Kiểu biểu đồ
barChartType: ChartType = 'bar';
barChartLegend = true;
barChartPlugins = [];

scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

 //#endregion

  constructor(private statistictService: StatisticService) { }

  ngOnInit(): void {
  }

//#region Method

loadDataChart(){
  let dataTableGenerate = [];
  if(this.chartValues !== null){
    for(let i = 0; i < this.labelInspection.length; i ++){
      dataTableGenerate = [];
      for(let j = 0; j < this.chartValues.length; j ++){
        dataTableGenerate.push(this.getInspectionCount(this.chartValues[j].inspectionsCountType, i == 0 ? 'ADMINISTRATIVE' : 'SPECIALIZATION'))
      }
      this.dataChartGenerate.push(dataTableGenerate);
    }
  }
  
  this.setModel(this.dataChartGenerate);
}

setModel(dataModel) {
  var dataSets = [];
    for (let i = 0; i < this.labelInspection.length; i++) {
      let data = {
        label: this.labelInspection[i],
        data: dataModel[i],
        backgroundColor: backGroundColor[i],
        borderColor: borderColor[i],
        borderWidth: 1
      };
      dataSets.push(data);
    }
    this.loadChart(dataSets)
  
}

loadChart(data) {
  if (this.myCharts != undefined) {
    this.myCharts.destroy();
  }
  if (this.barChartLabels.length == 0 || data.length == 0) return;

  this.myCharts = new Chart('myChart', {
    type: 'bar',
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        datalabels: {
          display: function (context) {
            const value = context.dataset.data[context.dataIndex] as any;
            return value > 0; 
          },
          color: '#black',
          align: 'top',
          anchor: 'end',
          
        },

      },
      scales: {
        yAxes: [{
          ticks: {
            beginAtZero: true,
            stepSize: 5,
            max: this.maxValue + 5
          }
        }]
      },
      animation: {
        duration: 100
      },
    },
    data: {
      labels: this.barChartLabels,
      datasets: data,
    },


  });
}

generateCharData(data: inspectionReportApi[]){
  this.years = [...this.statistictService.getDistinctYears(data)];
  if(this.years.length > 0){
    for(let i =0; i < this.years.length;i++){
      this.barChartLabels.push(this.years[i]);
    }
    
  }
  if(data !== null){
    this.chartValues = this.statistictService.transformInspectionData(data);
    this.maxValue = this.getMaxInspectionCount(this.chartValues);
  }
  else{
    this.chartValues = [];
  }
}

getInspectionCount(inspectionsCountType: inspectionsCountType[], type: string): number {
  const inspection = inspectionsCountType.find(item => item.inspectionType === type);
  return inspection ? inspection.inspectionCount : 0;
}

getMaxInspectionCount(data: inspectionsByYear[]): number {
  let maxCount = 0;  // Khởi tạo với giá trị âm vô cực để đảm bảo so sánh với mọi giá trị thực tế

  data.forEach(yearData => {
    yearData.inspectionsCountType.forEach(inspection => {
      if (inspection.inspectionCount > maxCount) {
        maxCount = inspection.inspectionCount;
      }
    });
  });

  return maxCount;
}

  //#endregion
}


