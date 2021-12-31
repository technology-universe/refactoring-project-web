import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import * as Chart from 'chart.js';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';
// import 'chartjs-plugin-labels';
import { Workbook } from 'exceljs';
import { jsPDF } from 'jspdf';
import { jsPdfTable } from '@app/pages/statistic/shared/sharemodles/font';
import * as moment from 'moment';
import * as fs from 'file-saver';
import 'chartjs-plugin-datalabels';


export const backGroundColor = [
  '#33a90c',
  '#ff9f40',
  '#ff6384',
  '#4bc0c0',
  '#007CC3',
  '#F47A1F',
  '#F44747',
  '#f4c448',
  '#a70ca9',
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

@Component({
  selector: 'app-tabs-chart-license',
  templateUrl: './tabs-chart-license.component.html',
  styleUrls: ['./tabs-chart-license.component.scss']
})
export class TabsChartLicenseComponent implements OnInit {
  myCharts: any = undefined;
  show: boolean = false;
  isLoading: boolean = false;

  itemPresent;
  itemClicked;

  title: string = '';
  titleStatictis = [];
  dataTableAll = [];
  dataCharts = [];
  label = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  doc: any;
  chartWorkbook: Workbook;
  @ViewChild('mychart') mychart: ElementRef;
  @ViewChild('exportChart') exportChart: ElementRef;

  @Input()
  get dataChart(): any { return this._dataChart; }
  set dataChart(dataChart: any) {
    if (dataChart != null) {
      this.title = dataChart.title
      this.dataTableAll = dataChart.table;
      this.titleStatictis = dataChart.statisticTitle;
      this.show = true;
      if (this.titleStatictis.length > 1) {
        this.label = dataChart.objectKey;
        this.label.shift();
        for (let i = 0; i < this.dataTableAll.length; i++) {
          this.dataTableAll[i].shift();
        }
        this.selectItem(0);
        return;
      }
      else {
        this.label = dataChart.objectKey;
        this.dataCharts = this.dataTableAll[0];
        console.log(this.dataChart)
        this.loadChart();
        // this.loadLegend()

      }
    }
    if (dataChart == null) {
      this.myCharts.destroy();
      this.title = '';
      this.titleStatictis = [];
      this.dataTableAll = [];
      this.dataCharts = [];
      this.label = [];
      this.show = false;
    }
  }
  private _dataChart = null;

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  ngOnInit(): void {
  }

  selectItem(idx) {
    this.itemClicked = -1;
    this.itemPresent = idx;
    this.dataCharts = this.dataTableAll[idx];
    this.loadChart();
    if (this.itemClicked === idx) { this.itemClicked = -1; }
    else { this.itemClicked = idx; }
  }
  loopGetImg(idx) {
    this.itemClicked = -1;
    this.dataCharts = this.dataTableAll[idx];
    this.loadChart();
    if (this.itemClicked === idx) { this.itemClicked = -1; }
    else { this.itemClicked = idx; }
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
        layout: {
          padding: 32
        },
        // rotation:0.8,
        legend: {
          display: true,
          position: 'right',
          labels: {
            boxWidth: 10,
            usePointStyle: true,
          }
        },

        animation: {
          duration: 100
        },
        plugins: {
          datalabels: {
            formatter: (value, ctx) => {
              let dataArr = ctx.chart.data.datasets[0].data;
              let total = this.sum(dataArr);     // sum from lodash        
              let percentage = (value * 100 / total).toFixed(2) + "%";
              return percentage;
            },
            offset: 10,
            borderRadius: 4,
            borderWidth: 1,
            color: 'black',
            // display:'auto',
            display: function (context) {
              if (context.dataset.data[context.dataIndex] !== 0) {
                return 'auto'
              }
              if (context.dataset.data[context.dataIndex] === 0) {
                return false
              }

            },
            // align: 'end',
            // anchor: 'end',
            align: 'top',
            anchor: function (context) {
              let dataArr = context.dataset.data;
              let total: any = 0;
              for (let i = 0; i < dataArr.length; i++) {
                // console.log(dataArr[i])
                let b = dataArr[i]
                total = total + b;
              }
              let a: any = context.dataset.data[context.dataIndex]
              let percentage = ((a * 100) / total);

              if (percentage > 5) {
                return 'center'
              }
              else return 'end'
            }
          }

        }
      },
      data: {
        labels: this.label,
        datasets: [{
          label: 'percentage',
          data: this.dataCharts,
          backgroundColor: backGroundColor,
        }]

      },
    });
  }
  sum(data): number {
    let total: number = 0;
    for (let i of data) {
      total = total + i
    }
    return total
  }
  SavePDF() {
    this.isLoading = true;

    jsPdfTable.openSanFont();
    this.doc = new jsPDF();
    var splitTitle = this.doc.splitTextToSize(this.title, 120, { align: 'center' });
    this.doc.setFont('Open-Sans-Regular', 'normal');
    this.doc.setFontSize(12);
    var text = this.doc.text(splitTitle, 100, 20, { align: 'center' });

    let y = 40;

    if (this.titleStatictis.length > 1) {
      for (let i = 0; i < this.titleStatictis.length; i++) {
        var app = this;
        (function (i) {
          setTimeout(function () {
            app.loopGetImg(i);
            let splitTitle = app.doc.splitTextToSize(app.titleStatictis[i], 120, { align: 'center' });
            app.doc.setFont('Open-Sans-Regular', 'normal');
            let text = app.doc.text(splitTitle, 100, y - 5, { align: 'center' });

            // var canvas = app.exportChart.nativeElement;
            // var dataURL = canvas.toDataURL();
            // var img = app.doc.addImage(dataURL, 'png', 20, 50, 170, 80);

            setTimeout(() => {

              // var dataURL = this.myCharts.toBase64Image();
              var canvas = app.exportChart.nativeElement;
              var dataURL = canvas.toDataURL();
              var img = app.doc.addImage(dataURL, 'png', 20, y, 170, 90);
            }, 150);
            setTimeout(() => {
              if (i % 2 != 0 && i != 0 && i < app.titleStatictis.length - 1) {
                app.doc.addPage();
                y = 40;
              }
              else y += 100;
            }, 160);

            // y += 90;
          }, 300 * i);
        })(i);

      }
      // setTimeout(() => {

      // }, 310 * this.titleStatictis.length)



    }
    else {
      var canvas = this.exportChart.nativeElement;
      var dataURL = canvas.toDataURL();
      this.doc.addImage(dataURL, 'png', 20, 30, 170, 80);

    }

    let timeout = 310 * this.titleStatictis.length;
    setTimeout(() => {
      if (this.titleStatictis.length > 1) {
        this.selectItem(this.itemPresent);
      }
      this.doc.save(`${this.title}.pdf`);
      this.isLoading = false;

    }, timeout);

  }

  initExcelForChart() {
    this.chartWorkbook = null;
    //Excel Title, Header, Data
    var header = this.title;

    var day = moment().format('DD');
    var month = moment().format('MM');
    var year = moment().format('YYYY');

    //Create workbook and worksheet
    // let workbook = new Workbook();
    this.chartWorkbook = new Workbook();
    let worksheet = this.chartWorkbook.addWorksheet('sheet 1');

    //Add Row and formatting
    // let titleRow = worksheet.addRow([title]);
    // titleRow.font = { name: 'Comic Sans MS', family: 4, size: 16, underline: 'double', bold: true }

    worksheet.mergeCells('A1:C1');
    worksheet.mergeCells('A2:C2');
    worksheet.mergeCells('F1:M1');
    worksheet.mergeCells('F2:M2');
    worksheet.mergeCells('F3:M3');
    worksheet.mergeCells('B6:K8');

    worksheet.getCell('A1').value = 'UBND TỈNH BÌNH DƯƠNG';
    worksheet.getCell('A1').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
    worksheet.getCell('A1').alignment = { horizontal: 'center' };

    worksheet.getCell('A2').value = 'SỞ CÔNG THƯƠNG';
    worksheet.getCell('A2').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
    worksheet.getCell('A2').alignment = { horizontal: 'center' };

    worksheet.getCell('F1').value = 'CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM';
    worksheet.getCell('F1').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
    worksheet.getCell('F1').alignment = { horizontal: 'center' };

    worksheet.getCell('F2').value = 'Độc lập - Tự do - Hạnh phúc';
    worksheet.getCell('F2').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
    worksheet.getCell('F2').alignment = { horizontal: 'center' };

    worksheet.getCell('F3').value = '----------------';
    worksheet.getCell('F3').font = { name: 'Times New Roman', family: 4, size: 11, bold: true };
    worksheet.getCell('F3').alignment = { horizontal: 'center' };

    worksheet.addRow([]);
    worksheet.getCell('K4').value = 'Bình Dương, ngày ' + day + ' tháng ' + month + ' năm ' + year;
    worksheet.getCell('K4').font = { name: 'Times New Roman', family: 4, size: 11, italic: true }
    worksheet.addRow([]);

    worksheet.getCell('B6').value = header.toUpperCase();
    worksheet.getCell('B6').font = { name: 'Times New Roman', family: 4, size: 13, bold: true };
    worksheet.getCell('B6').alignment = { horizontal: 'center', wrapText: true, vertical: 'middle' };



    // worksheet.mergeCells('B8:I20');
    var currentCellRows = 12
    var currentCellCols = 22
    // var cellEnd;
    //Add Header Row
    if (this.titleStatictis.length > 1) {
      for (let i = 0; i < this.titleStatictis.length; i++) {
        var app = this;
        (function (i) {
          setTimeout(function () {
            app.loopGetImg(i);
            worksheet.addRow([]);

            worksheet.getCell(`F${currentCellRows - 2}`).value = app.titleStatictis[i];
            worksheet.getCell(`F${currentCellRows - 2}`).font = { name: 'Times New Roman', family: 4, size: 12, bold: true };


            let currentCell = `B${currentCellRows}:K${currentCellCols}`;
            worksheet.mergeCells(currentCell);
            setTimeout(() => {
              var dataURL = app.myCharts.toBase64Image();
              let logo = app.chartWorkbook.addImage({
                base64: dataURL,
                extension: 'png',
              });
              worksheet.addImage(logo, currentCell);
            }, 200);


            currentCellRows += 15;
            currentCellCols += 15;
          }, 250 * i);

        })(i);

      }

    }
    else {
      let currentCell = `B${currentCellRows - 2}:K${currentCellCols - 2}`;
      worksheet.mergeCells(currentCell);
      var dataURL = this.myCharts.toBase64Image();
      let logo = this.chartWorkbook.addImage({
        base64: dataURL,
        extension: 'png',
      });
      worksheet.addImage(logo, currentCell);
      // cellEnd = currentCell;  
    }

  }

  saveExcel() {
    this.isLoading = true;
    this.initExcelForChart();
    //Generate Excel File with given name
    let timeout = 250 * this.titleStatictis.length;
    setTimeout(() => {
      if (this.titleStatictis.length > 1) {
        this.selectItem(this.itemPresent);
      }
      this.chartWorkbook.xlsx.writeBuffer().then((data) => {
        let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        fs.saveAs(blob, this.title + '.xlsx');
        this.isLoading = false;
      })
    }, timeout);
  }

}
