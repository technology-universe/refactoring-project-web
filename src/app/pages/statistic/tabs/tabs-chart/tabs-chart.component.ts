import { DatePipe } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Workbook } from 'exceljs';
import { jsPDF } from 'jspdf';
import { jsPdfTable } from '../../shared/sharemodles/font';
import { Label } from 'ng2-charts';
import { ReportService } from '../../shared/services/report.service';
import * as fs from 'file-saver';
import * as Chart from 'chart.js';
import { criteria } from '../../shared/sharemodles/models';
import * as moment from 'moment';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import 'chartjs-plugin-labels';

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
  statistic = [];
  objectClass: string;
  labelCri = [];
  time = [];
  typeLocation: string = '';
  titleStatictis = [];
  modelCode: number;
  itemClicked;
  title: string;
  myCharts: any;
  dataChartGenerateAll = [];
  location = [];
  cri: criteria;
  doc: any;
  indexSelectTab: number;
  show: boolean = false;
  isLoading: boolean = false;
  maxValue: number = 0;
  @ViewChild('mychart') mychart: ElementRef;

  //chart export pdf
  chartWorkbook: Workbook;
  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    if (data != null) {
      this.cri = data.dataStatistic.structure.criteria;
      this.location = data.dataStatistic.structure.districts;
      this.statistic = data.dataStatistic.statistic;
      this.maxValue = 0;
      this.checkMaxValue(this.statistic)


      this.time = data.dataStatistic.structure.times;
      this.objectClass = data.dataStatistic.structure.objClass.name
      this.typeLocation = '';
      this.title = data.title;
      this.titleStatictis = [];
      this.barChartData = [];
      this.barChartLabels = [];
      this.show = true;
      this.indexSelectTab = data.id;
      if (this.cri != null && this.location != null && this.time != null) {
        // this.show = true;
        this.modelCode = 4;
        this.titleStatictis = data.dataStatistic.structure.times;
        this.checkDisOrWard(this.location);
        this.selectItem(data.item, data.id)

        // this.selectItem(this.time[this.indexSelectTab], this.indexSelectTab);
      }
      if (this.cri == null && this.location != null && this.time != null) {
        // this.show = true;
        this.modelCode = 3;
        this.titleStatictis = data.dataStatistic.structure.times;
        this.checkDisOrWard(this.location);
        this.selectItem(data.item, data.id)

        // this.selectItem(this.time[this.indexSelectTab], this.indexSelectTab)
      }
      if (this.cri != null && this.location == null && this.time != null) {
        // this.show = true;
        this.modelCode = 2;
        this.getBarChartLabel();
        this.loadDataChart2();
      }
      if (this.cri != null && this.location != null && this.time == null) {
        // this.show = true;
        this.modelCode = 2;
        this.getBarChartLabel();
        this.loadDataChart2();
      }
      if (this.cri == null && this.location == null && this.time != null) {
        // this.show = true;
        this.modelCode = 1;
        this.getBarChartLabel();
        this.loadChartData1();
      }
      if (this.cri == null && this.location != null && this.time == null) {
        // this.show = true;
        this.modelCode = 1;
        this.getBarChartLabel();
        this.loadChartData1();
      }
      if (this.cri != null && this.location == null && this.time == null) {
        // this.show = true;
        this.modelCode = 1;
        this.getBarChartLabel();
        this.loadChartData1();
      }
      // this.generateTitle();

    }
    if (data == null) {
      this.titleStatictis = [];
      this.show = false;
      this.title = '';
      if (this.myCharts != undefined) {
        this.myCharts.destroy();
      }
    }
  }
  private _data: any = null;

  constructor(
    private reported: ReportService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    // this.reported.dataTableOb.subscribe((res: any) => {
    //   if (res == 'change') {
    //     this.titleStatictis = [];
    //     this.show = false;
    //     this.title = '';
    //     if (this.myCharts != undefined) {
    //       this.myCharts.destroy();
    //     }
    //   }
    //   if (res != '' && res != 'change') {
    //     this.cri = res.data.structure.criteria;
    //     this.location = res.data.structure.districts;
    //     this.statistic = res.data.statistic;
    //     this.time = res.data.structure.times;
    //     this.objectClass = res.data.structure.objClass.name
    //     this.typeLocation = '';
    //     this.title = '';
    //     this.titleStatictis = [];
    //     this.barChartData = [];
    //     this.barChartLabels = [];
    //     this.show = true;

    //     if (this.cri != null && this.location != null && this.time != null) {
    //       // this.show = true;
    //       this.modelCode = 4;
    //       this.titleStatictis = res.data.structure.times;
    //       this.checkDisOrWard(this.location);
    //       this.selectItem(this.time[this.indexSelectTab], this.indexSelectTab)
    //     }
    //     if (this.cri == null && this.location != null && this.time != null) {
    //       // this.show = true;
    //       this.modelCode = 3;
    //       this.titleStatictis = res.data.structure.times;
    //       this.checkDisOrWard(this.location);
    //       this.selectItem(this.time[this.indexSelectTab], this.indexSelectTab)
    //     }
    //     if (this.cri != null && this.location == null && this.time != null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.getBarChartLabel();
    //       this.loadDataChart2();
    //     }
    //     if (this.cri != null && this.location != null && this.time == null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.getBarChartLabel();
    //       this.loadDataChart2();
    //     }
    //     if (this.cri == null && this.location == null && this.time != null) {
    //       // this.show = true;
    //       this.modelCode = 1;
    //       this.getBarChartLabel();
    //       this.loadChartData1();
    //     }
    //     if (this.cri == null && this.location != null && this.time == null) {
    //       // this.show = true;
    //       this.modelCode = 1;
    //       this.getBarChartLabel();
    //       this.loadChartData1();
    //     }
    //     if (this.cri != null && this.location == null && this.time == null) {
    //       // this.show = true;
    //       this.modelCode = 1;
    //       this.getBarChartLabel();
    //       this.loadChartData1();
    //     }
    //     this.generateTitle();
    //   }
    // })

  }
  // generateTitle() {
  //   this.title = "Thống kê số lượng";
  //   if (this.cri != null) {
  //     let cri = this.cri.name;
  //     this.title = this.title + ' theo ' + cri.toLowerCase();
  //     this.checkTitleClass();
  //   }
  //   else { this.checkTitleClass(); }
  // }
  // checkTitleClass() {
  //   this.title = this.title + ' của ' + this.objectClass;
  //   this.checkTitleArea();
  // }
  // checkTitleArea() {
  //   if (this.typeLocation == 'district') {
  //     this.title = this.title + ' thuộc địa bàn tỉnh Bình Dương';
  //     this.checkTitleTime();
  //   }
  //   if (this.typeLocation == 'ward') {
  //     let Ward = this.location[0].wards;
  //     if (this.location.length == 1) {
  //       if (Ward.length == 1) {
  //         this.title = this.title + ' thuộc ' + Ward[0].name + ' ' + this.location[0].name;
  //         this.checkTitleTime();
  //       }
  //       else {
  //         this.title = this.title + ' thuộc ' + this.location[0].name;
  //         this.checkTitleTime();
  //       }
  //     }
  //   }
  //   if (this.typeLocation == '') {
  //     this.checkTitleTime();
  //   }
  // }
  // checkTitleTime() {

  //   if (this.time != null) {
  //     let time = this.time[0].name;
  //     if (this.time.length == 1) {
  //       this.title = this.title + ' ' + this.time[0].name.toLowerCase();

  //     }
  //     else {
  //       if (time.includes('Năm')) {
  //         this.title = this.title + ' tất cả các năm.';
  //       }
  //       if (time.includes('Tháng')) {
  //         let index = time.indexOf("/");
  //         let length = time.length;
  //         let year = time.slice(index + 1, length)
  //         this.title = this.title + ' tất cả các tháng năm ' + year;
  //       }
  //       if (time.includes('Quý')) {
  //         let index = time.indexOf("/");
  //         let length = time.length;
  //         let year = time.slice(index + 1, length)
  //         this.title = this.title + ' tất cả các quý năm ' + year;
  //       }
  //     }
  //   }

  // }
  getBarChartLabel() {
    if (this.location == null && this.time != null) {
      for (let i = 0; i < this.time.length; i++) {
        this.barChartLabels.push(this.time[i].name);
      }
    }
    if (this.time == null && this.location != null) {
      this.checkDisOrWard(this.location);
    }
    if (this.time == null && this.location == null) {
      let cri = this.cri.values;
      for (let i = 0; i < cri.length; i++) {
        this.barChartLabels.push(cri[i].name);
      }
    }
  }
  checkDisOrWard(data) {

    if (data.length > 1) {
      this.typeLocation = 'district';
      for (let i = 0; i < data.length; i++) {
        this.barChartLabels.push(data[i].name);
      }

    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
      let listWard = data[0].wards;
      for (let i = 0; i < listWard.length; i++) {
        this.barChartLabels.push(listWard[i].name);
      }
    }
  }
  loadDataChart(index) {
    var countCri = this.cri.values.length;

    let dataTableGenerate = [];
    this.dataChartGenerateAll = [];

    if (this.typeLocation == 'district') {
      for (let u = 0; u < countCri; u++) {
        dataTableGenerate = [];
        for (let i = 0; i < this.location.length; i++) {
          let stringCode = index + '_' + this.location[i].code + '_' + this.cri.values[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataChartGenerateAll.push(dataTableGenerate);
      }
    }
    if (this.typeLocation == 'ward') {
      let codeDis = this.location[0].code;
      let ward = this.location[0].wards;

      for (let u = 0; u < countCri; u++) {
        dataTableGenerate = [];
        for (let i = 0; i < ward.length; i++) {
          let stringCode = index + '_' + codeDis + '_' + ward[i].code + '_' + this.cri.values[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataChartGenerateAll.push(dataTableGenerate);
      }
    }


    this.setModel1(this.dataChartGenerateAll)
  }
  loadDataChart3(index) {

    this.barChartData = [];

    if (this.typeLocation == 'district') {
      this.barChartData = [];
      for (let i = 0; i < this.location.length; i++) {
        let stringCode = index + '_' + this.location[i].code;
        var value = this.checkValue(stringCode);

        this.barChartData.push(value);
      }
      this.loadChart();

    }
    if (this.typeLocation == 'ward') {
      let codeDis = this.location[0].code;
      let ward = this.location[0].wards;

      this.barChartData = [];
      for (let i = 0; i < ward.length; i++) {
        let stringCode = index + '_' + codeDis + '_' + ward[i].code;
        var value = this.checkValue(stringCode);

        this.barChartData.push(value);
      }
      this.loadChart();

    }


  }
  checkValue(stringCode) {
    for (let i = 0; i < this.statistic.length; i++) {
      if (this.statistic[i].code == stringCode) {
        return this.statistic[i].value
      }
    }
  }

  selectItem(item, idx) {
    this.itemClicked = -1;
    this.indexSelectTab = idx;
    if (this.modelCode == 3) {
      this.loadDataChart3(item.code);
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }

    }

    if (this.modelCode == 4) {
      this.loadDataChart(item.code);
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }
    }
  }
  loopGetImg(item, idx) {
    this.itemClicked = -1;
    if (this.modelCode == 3) {
      this.loadDataChart3(item.code);
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }

    }

    if (this.modelCode == 4) {
      this.loadDataChart(item.code);
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }
    }
  }
  loadDataChart2() {
    var countCri = this.cri.values.length;
    let dataTableGenerate = [];
    this.dataChartGenerateAll = [];
    if (this.typeLocation == '') {

      let time = this.time;
      for (let u = 0; u < countCri; u++) {
        dataTableGenerate = [];
        for (let i = 0; i < time.length; i++) {
          let stringCode = time[i].code + '_' + this.cri.values[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataChartGenerateAll.push(dataTableGenerate);
      }
    }
    if (this.typeLocation == 'district') {

      let location = this.location;
      for (let u = 0; u < countCri; u++) {
        dataTableGenerate = [];
        for (let i = 0; i < location.length; i++) {
          let stringCode = location[i].code + '_' + this.cri.values[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataChartGenerateAll.push(dataTableGenerate);
      }
    }
    if (this.typeLocation == 'ward') {

      let location = this.location[0].wards;
      for (let u = 0; u < countCri; u++) {
        dataTableGenerate = [];
        for (let i = 0; i < location.length; i++) {
          let stringCode = this.location[0].code + '_' + location[i].code + '_' + this.cri.values[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataChartGenerateAll.push(dataTableGenerate);
      }
    }
    this.setModel1(this.dataChartGenerateAll)
  }
  loadChartData1() {
    if (this.typeLocation == '') {
      if (this.time != null) {
        this.barChartData = [];
        for (let i = 0; i < this.time.length; i++) {
          let stringCode = this.time[i].code;
          var value = this.checkValue(stringCode);

          this.barChartData.push(value);
        }
      }
      if (this.time == null) {
        let cri = this.cri.values
        this.barChartData = [];
        for (let i = 0; i < cri.length; i++) {
          let stringCode = cri[i].code;
          var value = this.checkValue(stringCode);

          this.barChartData.push(value);
        }
      }

      this.loadChart();
    }
    if (this.typeLocation == 'district') {

      this.barChartData = [];
      for (let i = 0; i < this.location.length; i++) {
        let stringCode = this.location[i].code;
        var value = this.checkValue(stringCode);

        this.barChartData.push(value);
      }
      this.loadChart();
    }
    if (this.typeLocation == 'ward') {
      let ward = this.location[0].wards;
      this.barChartData = [];
      for (let i = 0; i < ward.length; i++) {
        let stringCode = this.location[0].code + '_' + ward[i].code;
        var value = this.checkValue(stringCode);

        this.barChartData.push(value);
      }
      this.loadChart();
    }
  }

  setModel1(dataModel) {
    // let label = data[0].child;
    var dataSets = [];
    for (let i = 0; i < this.cri.values.length; i++) {
      // this.labelCri.push(label[i].value)
      let data = {
        label: this.cri.values[i].name,
        data: dataModel[i],
        backgroundColor: backGroundColor[i],
        borderColor: borderColor[i],
        borderWidth: 1
      };
      dataSets.push(data);
    }
    this.loadChart2(dataSets)
  }

  loadChart2(data) {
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
          labels: [
            {
              render: 'value',
              position: 'outside',
              fontColor: '#black',
              // precision: 2,
            }],
        },
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true,
              stepSize: 5,
              max: this.maxValue + 5
              // max:100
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
  loadChart() {
    if (this.myCharts != undefined) {
      this.myCharts.destroy();
    }
    if (this.barChartLabels.length == 0 || this.barChartData.length == 0) return;
    this.myCharts = new Chart('myChart', {
      type: 'bar',
      options: {
        responsive: true,
        maintainAspectRatio: false,
        legend: {
          display: false
        },
        scales: {
          yAxes: [{

            ticks: {
              beginAtZero: true,
              stepSize: 5,
              max: this.maxValue + 5
              // max:100
            }
          }]
        },
        animation: {
          duration: 100
        },
        plugins: {
          // title: {
          //   display: true,
          // },
          labels: [
            {
              render: 'value',
              position: 'outside',
              fontColor: '#black',

            }],

        }
      },
      data: {
        labels: this.barChartLabels,
        datasets: [{
          data: this.barChartData,
          backgroundColor: backGroundColor,
          borderColor: borderColor,
          borderWidth: 1
        }]
      },
    });
  }
  // jsPdfTable.openSanFont();
  // const doc = new jsPDF();
  // var splitTitle = doc.splitTextToSize(this.title, 120, { align: 'center' });
  // doc.setFont('Open-Sans-Regular', 'normal');
  // doc.setFontSize(20);
  // var text = doc.text(splitTitle, 100, 20, { align: 'center' });

  // var canvas = this.exportChart.nativeElement;
  // var dataURL = canvas.toDataURL();

  // var img = doc.addImage(dataURL, 'png', 20, 40, 170, 80); //addImage(image, format, x-coordinate, y-coordinate, width, height)
  // doc.output('dataurlnewwindow');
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
            app.loopGetImg(app.titleStatictis[i], i);
            let splitTitle = app.doc.splitTextToSize(app.titleStatictis[i].name, 120, { align: 'center' });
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
        this.selectItem(this.titleStatictis[this.indexSelectTab], this.indexSelectTab);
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
    var currentCellCols = 24
    // var cellEnd;
    //Add Header Row
    if (this.titleStatictis.length > 1) {
      for (let i = 0; i < this.titleStatictis.length; i++) {
        var app = this;
        (function (i) {
          setTimeout(function () {
            app.loopGetImg(app.titleStatictis[i], i);
            worksheet.addRow([]);

            worksheet.getCell(`F${currentCellRows - 2}`).value = app.titleStatictis[i].name;
            worksheet.getCell(`F${currentCellRows - 2}`).font = { name: 'Times New Roman', family: 4, size: 12, bold: true };


            let currentCell = `C${currentCellRows}:J${currentCellCols}`;
            worksheet.mergeCells(currentCell);
            setTimeout(() => {
              var dataURL = app.myCharts.toBase64Image();
              let logo = app.chartWorkbook.addImage({
                base64: dataURL,
                extension: 'png',
              });
              worksheet.addImage(logo, currentCell);
            }, 200);


            currentCellRows += 17;
            currentCellCols += 17;
          }, 250 * i);

        })(i);

      }

    }
    else {
      let currentCell = `C${currentCellRows - 2}:J${currentCellCols - 2}`;
      worksheet.mergeCells(currentCell);
      var dataURL = this.myCharts.toBase64Image();
      let logo = this.chartWorkbook.addImage({
        base64: dataURL,
        extension: 'png',
      });
      worksheet.addImage(logo, currentCell);
      // cellEnd = currentCell;  
    }
    // worksheet.getCell(`B${currentCellRows + 2}`).value = "Phụ trách bộ phận";
    // worksheet.getCell(`B${currentCellRows + 2}`).font = {name: 'Times New Roman', family: 4, size: 12, bold: true };
    // worksheet.getCell(`B${currentCellRows + 2}`).alignment = { horizontal: 'center', wrapText: true };

    // worksheet.getCell(`I${currentCellRows + 2}`).value = "Người báo cáo";
    // worksheet.getCell(`I${currentCellRows + 2}`).font = {name: 'Times New Roman', family: 4, size: 12, bold: true };
    // worksheet.getCell(`I${currentCellRows + 2}`).alignment = { horizontal: 'center', wrapText: true };
  }

  saveExcel() {
    this.isLoading = true;
    this.initExcelForChart();
    //Generate Excel File with given name
    let timeout = 250 * this.titleStatictis.length;
    setTimeout(() => {
      if (this.titleStatictis.length > 1) {
        this.selectItem(this.titleStatictis[this.indexSelectTab], this.indexSelectTab);
      }
      this.chartWorkbook.xlsx.writeBuffer().then((data) => {
        let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        fs.saveAs(blob, this.title + '.xlsx');
        this.isLoading = false;
      })
    }, timeout);
  }
  checkMaxValue(data) {
    for (let i of data) {
      if (i.value > this.maxValue) {
        this.maxValue = i.value
      }
    }
  }
}



