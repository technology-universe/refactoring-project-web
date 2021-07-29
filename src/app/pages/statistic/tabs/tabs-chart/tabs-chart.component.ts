import { DatePipe } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
// import { ChartDataSets, ChartOptions, ChartType } from 'chart.js';
import { Workbook } from 'exceljs';
import { jsPDF } from 'jspdf';
import { Label } from 'ng2-charts';
import { ReportService } from '../../shared/services/report.service';
import { jsPdfTable } from '../../shared/sharemodles/font';
import * as fs from 'file-saver';
import * as Chart from 'chart.js';
// import Chart from 'chart.js/auto';





@Component({
  selector: 'stats-tabs-chart',
  templateUrl: './tabs-chart.component.html',
  styleUrls: ['./tabs-chart.component.scss']
})
export class TabsChartComponent implements OnInit {
  @ViewChild('exportChart') exportChart: ElementRef;
  dataCallApi: any;
  titleChart: string;
  dataTable = [];
  allDataTable = [];
  barChartLabels: Label[] = [];
  barChartData = [];
  // barChartType: ChartType = 'bar';
  myCharts: any;
  @ViewChild('mychart') mychart: ElementRef;
  // { nativeElement: any; }
  // dataExample = dataExample3;

  // public barChartOptions: ChartOptions = {
  //   scales: {
  //     yAxes: [{
  //       ticks: {
  //         beginAtZero: true
  //       }
  //     }]
  //   },
  //   legend: {
  //     display: false
  //   },
  //   elements: {
  //     point: {
  //       radius: 0
  //     }
  //   }
  // };
  // public barChartLabels: Label[] = [];
  // public barChartType: ChartType = 'bar';
  // public barChartLegend = true;
  // public barChartPlugins = [];
  // public barChartData: ChartDataSets[] = [{ data: [], borderWidth: 1, }]


  // barChartColors = [
  //   {
  //     backgroundColor: [
  //       'rgba(255, 99, 132, 0.2)',
  //       'rgba(54, 162, 235, 0.2)',
  //       'rgba(255, 206, 86, 0.2)',
  //       'rgba(75, 192, 192, 0.2)',
  //       'rgba(153, 102, 255, 0.2)',
  //       'rgba(255, 159, 64, 0.2)',
  //       'rgb(169, 157, 12 , 0.2)',
  //       'rgb(167, 12 ,169 , 0.2)',
  //       'rgb(12, 162, 169 , 0.2)',
  //       'rgb(51, 169, 12 , 0.2)',
  //       'rgb(109, 96 ,7 , 0.2)',
  //       'rgb(93, 128, 25 , 0.2)',
  //       'rgb(57, 150, 142 , 0.2)',
  //       'rgb(26, 146, 74 , 0.2)',
  //       'rgb(38, 169, 208 , 0.2)'
  //     ],
  //     borderColor: [
  //       'rgba(255,99,132,1)',
  //       'rgba(54, 162, 235, 1)',
  //       'rgba(255, 206, 86, 1)',
  //       'rgba(75, 192, 192, 1)',
  //       'rgba(153, 102, 255, 1)',
  //       'rgba(255, 159, 64, 1)',
  //       'rgb(169, 157, 12 ,1)',
  //       'rgb(167, 12, 169 ,1)',
  //       'rgb(12, 162, 169 ,1)',
  //       'rgb(51, 169, 12 ,1)',
  //       'rgb(109, 96, 7 ,1)',
  //       'rgb(93, 128, 25 ,1)',
  //       'rgb(57, 150, 142 ,1)',
  //       'rgb(26, 146, 74 ,1)',
  //       'rgb(38, 169, 208 ,1)'

  //     ]
  //   }
  // ];
  constructor(
    private reported: ReportService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {

        if (res.data.modelCode == 1 ) {
          this.dataTable = res.data.statistical;
          this.loadData(this.dataTable);
          // this.myCharts.update();
        }
        if (res.data.modelCode == 2 ) {
          this.dataTable = res.data.statistical[0].child;
          this.loadData(this.dataTable);
          // this.myCharts.update();
        }

      }

    })

  }
  loadData(data) {
    this.barChartData = [];
    this.barChartLabels = [];
    for (let i = 0; i < data.length; i++) {
      this.barChartData.push(data[i].sum);
      this.barChartLabels.push(data[i].value)
    }

    this.loadChart()
  }
  loadChart() {
    if (this.myCharts != undefined) {
      this.myCharts.destroy();

    }
    this.myCharts = new Chart('myChart', {
      type: 'bar',
      options: {
        legend: {
          display: false
        },
      },
      data: {
        labels: this.barChartLabels,
        datasets: [{
          data: this.barChartData,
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

          ],
          borderWidth: 1
        }]
      },
    });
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

    var img = doc.addImage(dataURL, 'png', 20, 60, 170, 80); //addImage(image, format, x-coordinate, y-coordinate, width, height)
    doc.output('dataurlnewwindow');
    // doc.save('chart.pdf')
  }
  saveExcel() {
    //Excel Title, Header, Data
    var title = 'title sheet';
    var header = [];


    //Create workbook and worksheet
    let workbook = new Workbook();
    let worksheet = workbook.addWorksheet('sheet 1');

    //Add Row and formatting
    let titleRow = worksheet.addRow([title]);
    titleRow.font = { name: 'Comic Sans MS', family: 4, size: 16, underline: 'double', bold: true }
    worksheet.addRow([]);
    worksheet.addRow([]);
    worksheet.addRow([]);
    let subTitleRow = worksheet.addRow(['Date : ' + this.datePipe.transform(new Date(), 'medium')])

    worksheet.mergeCells('A1:D2');
    worksheet.mergeCells('A7:E20');
    //Blank Row 
    worksheet.addRow([]);
    //Add Header Row
    let headerRow = worksheet.addRow(header);
    worksheet.columns.forEach(function (column, i) {
      var maxLength = 0;
      column["eachCell"]({ includeEmpty: true }, function (cell) {
        var columnLength = cell.value ? cell.value.toString().length : 15;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 15 : maxLength;
    });
    // Cell Style : Fill and Border
    headerRow.eachCell((cell, number) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFFF00' },
        bgColor: { argb: 'FF0000FF' }
      }
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
    })

    var canvas = this.exportChart.nativeElement;
    var dataURL = canvas.toDataURL();
    let logo = workbook.addImage({
      base64: dataURL,
      extension: 'png',
    });
    worksheet.addImage(logo, 'A7:E20');



    worksheet.addRow([]);
    //Footer Row
    let footerRow = worksheet.addRow(['This is system generated excel sheet.']);
    footerRow.getCell(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFCCFFE5' }
    };
    footerRow.getCell(1).border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } }
    //Merge Cells
    worksheet.mergeCells(`A${footerRow.number}:F${footerRow.number}`);
    //Generate Excel File with given name
    workbook.xlsx.writeBuffer().then((data) => {
      let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      fs.saveAs(blob, 'sheet.xlsx');
    })
  }

}



