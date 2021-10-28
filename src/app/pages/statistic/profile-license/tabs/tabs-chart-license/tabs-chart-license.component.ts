import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
  itemClicked;
  title: string = '';
  titleStatictis = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  @ViewChild('mychart') mychart: ElementRef;
  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  ngOnInit(): void {
    this.loadChart();
  }
  saveExcel() {
    
  }
  selectItem(item,id) {
    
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
          display: true
        },
        // scales: {
        //   yAxes: [{
        //     ticks: {
        //       beginAtZero: true
        //     }
        //   }]
        // },
        animation: {
          duration: 100
        }
      },
      data: {
        labels: [
          'Red',
          'Blue',
          'Yellow'
        ],
        datasets: [{
          label: 'My First Dataset',
          data: [300, 50, 100],
          backgroundColor: [
            'rgb(255, 99, 132)',
            'rgb(54, 162, 235)',
            'rgb(255, 205, 86)'
          ],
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
