import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ChartDataSets, ChartOptions, ChartType } from 'chart.js';
import {jsPDF} from 'jspdf';
import { Label } from 'ng2-charts';
import { ReportService } from '../../shared/services/report.service';
import { jsPdfTable } from '../../shared/sharemodles/font';
import {  dataexample, dataTable } from '../../shared/sharemodles/models';

@Component({
  selector: 'app-tabs-chart',
  templateUrl: './tabs-chart.component.html',
  styleUrls: ['./tabs-chart.component.scss']
})
export class TabsChartComponent implements OnInit {
  @ViewChild('exportChart') exportChart: ElementRef;

  dataCallApi: any;
  titleChart: string;
  dataTable = [];
  allDataTable = [];

  dataExample: dataTable = dataexample;

  public barChartOptions: ChartOptions = {
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true
        }
      }]
    },
    legend: {
      display: false
    },
    elements: {
      point: {
        radius: 0
      }
    }
  };
  public barChartLabels: Label[] = [];
  public barChartType: ChartType = 'bar';
  public barChartLegend = true;
  public barChartPlugins = [];
  public barChartData: ChartDataSets[] = [{ data: [], borderWidth: 1, }]


  barChartColors = [
    {
      backgroundColor: [
        'rgba(255, 99, 132, 0.2)',
        'rgba(54, 162, 235, 0.2)',
        'rgba(255, 206, 86, 0.2)',
        'rgba(75, 192, 192, 0.2)',
        'rgba(153, 102, 255, 0.2)',
        'rgba(255, 159, 64, 0.2)',
        'rgb(169, 157, 12 , 0.2)',
        'rgb(167, 12 ,169 , 0.2)',
        'rgb(12, 162, 169 , 0.2)',
        'rgb(51, 169, 12 , 0.2)',
        'rgb(109, 96 ,7 , 0.2)',
        'rgb(93, 128, 25 , 0.2)',
        'rgb(57, 150, 142 , 0.2)',
        'rgb(26, 146, 74 , 0.2)',
        'rgb(38, 169, 208 , 0.2)'
      ],
      borderColor: [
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
    }
  ];
  constructor(
    private reported: ReportService
  ) { }

  ngOnInit(): void {
    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {
        // bug
        this.dataCallApi = res;
        this.dataTable = this.dataExample.dataChart;
        this.loadData(this.dataTable);
      }

    })
  }
  loadData(data) {
    this.barChartData[0].data = [];
    this.barChartLabels = [];
    for (let i = 0; i < data.length; i++) {
      this.barChartData[0].data.push(data[i].countRecord);
      this.barChartLabels.push(data[i].name)
    }
    this.titleChart = this.dataCallApi.name;


  }
  SavePDF() {
    jsPdfTable.openSanFont();
    const doc = new jsPDF();

    doc.setFont('Open-Sans-Regular', 'normal');
    doc.setFontSize(20);
    var text = doc.text(`Hello Thái Dúi
    xuns
    đấ 
    
    kakaka
    áđâs {{titleChart}}`, 10, 10);

    var canvas = this.exportChart.nativeElement;
    var dataURL = canvas.toDataURL();
    var img = doc.addImage(dataURL, 'png', 20, 20 , 170, 80); //addImage(image, format, x-coordinate, y-coordinate, width, height)


    doc.save('chart.pdf')
  }
  

}
