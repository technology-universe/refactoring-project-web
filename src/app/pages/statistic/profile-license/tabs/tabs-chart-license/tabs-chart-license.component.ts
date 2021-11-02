import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { backGroundColor } from '@app/pages/statistic/tabs/tabs-chart/tabs-chart.component';
import * as Chart from 'chart.js';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';

@Component({
  selector: 'app-tabs-chart-license',
  templateUrl: './tabs-chart-license.component.html',
  styleUrls: ['./tabs-chart-license.component.scss']
})
export class TabsChartLicenseComponent implements OnInit {
  myCharts: any;
  show: boolean = false;
  isLoading:boolean=false;

  itemClicked;
  title: string = '';
  titleStatictis = [];
  dataTableAll=[];
  dataCharts=[];
  label=[];
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  @ViewChild('mychart') mychart: ElementRef;
  
  @Input() 
  get dataChart(): any { return this._dataChart; }
  set dataChart(dataChart: any) {
    if(dataChart != null){
      this.dataTableAll= dataChart.table;
      this.titleStatictis= dataChart.statisticTitle;
      if(this.titleStatictis.length > 0){
        this.label = dataChart.objectKey;
        this.label.shift();
        for(let i=0;i< this.dataTableAll.length;i++){
          this.dataTableAll[i].shift();
        }
        // console.log(this.label)
      }
      else{
        this.label = dataChart.objectKey;
        // console.log(this.label)
      }
      this.selectItem(0)
    }
  }
  private _dataChart = null;

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  ngOnInit(): void {
    this.loadChart();
  }
  saveExcel() {
    
  }
  selectItem(id) {
    console.log(id)
    this.dataCharts = this.dataTableAll[id];
    this.loadChart();
  }
  loadChart() {
    if (this.myCharts != undefined) {
      this.myCharts.destroy();
    }
    this.myCharts = new Chart('myChart', {
      type: 'pie',
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: {
          display: true,
          position: 'right'
        },

        animation: {
          duration: 100
        },
        // plugins: {
        //   labels: {
        //     render: 'percentage',
        //     fontColor: ['green', 'white', 'red'],
        //     precision: 2
        //   }
        // },
      },
      data: {
        labels: this.label,
        datasets: [{
          label: 'percentage',
          data: this.dataCharts,
          backgroundColor: backGroundColor,
        }]
        // labels: this.barChartLabels,
        // datasets: [{
        //   data: this.barChartData,
        //   backgroundColor: backGroundColor,
        //   borderColor: borderColor,
        //   borderWidth: 1
        // }]
      },
    });
  }
}
