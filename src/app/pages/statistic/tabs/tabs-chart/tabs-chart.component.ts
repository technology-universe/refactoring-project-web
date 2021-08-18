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
import { SectorModel } from '@app/pages/category/shared/models/sector.model';
// import Chart from 'chart.js/auto';

export const backGroundColor = [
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
  cri = [];
  @ViewChild('mychart') mychart: ElementRef;

  constructor(
    private reported: ReportService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {
        this.title = res.data.title;
        this.cri = res.data.structure.criteria;
        this.location = res.data.structure.districts;
        this.statistic = res.data.statistic;
        this.time = res.data.structure.times;

        this.typeLocation = '';
        // this.title = '';
        this.titleStatictis = [];
        // this.cri = [];
        // this.location = [];
        // this.statistic = [];
        // this.time = [];
        this.barChartData = [];
        this.barChartLabels = [];

        if (this.cri != null && this.location != null && this.time != null) {
          console.log(res);
          this.modelCode = 4;
          this.titleStatictis = res.data.structure.times;
          // this.cri = res.data.structure.criteria;
          // this.location = res.data.structure.districts;
          // this.statistic = res.data.statistic;
          // this.time = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.selectItem(this.time[0], 0)

        }
        if (this.cri == null && this.location != null && this.time != null) {
          console.log(res);
          this.modelCode = 3;
          this.titleStatictis = res.data.structure.times;
          // this.cri = res.data.structure.criteria;
          // this.location = res.data.structure.districts;
          // this.statistic = res.data.statistic;
          // this.time = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.selectItem(this.time[0], 0)
        }
        if (this.cri != null && this.location == null && this.time != null) {
          console.log(res);
          this.modelCode = 2;
          // this.title = res.data.title;
          // this.cri = res.data.structure.criteria;
          // this.location = res.data.structure.districts;
          // this.statistic = res.data.statistic;
          // this.time = res.data.structure.times;
          this.getBarChartLabel();
          this.loadDataChart2();
        }
        if (this.cri != null && this.location != null && this.time == null) {
          console.log(res);
          this.modelCode = 2;
          this.getBarChartLabel();
          this.loadDataChart2();
        }
        if (this.cri == null && this.location == null && this.time != null) {
          console.log(res);
          this.modelCode = 1;
          this.getBarChartLabel();
          this.loadChartData1();
        }
        if (this.cri == null && this.location != null && this.time == null) {
          console.log(res);
          this.modelCode = 1;
          this.getBarChartLabel();
          this.loadChartData1();
        }
        if (this.cri != null && this.location == null && this.time == null) {
          console.log(res);
          this.modelCode = 1;
          this.getBarChartLabel();
          this.loadChartData1();
        }
      }

    })

  }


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
      console.log(this.barChartLabels);

    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
      let listWard = data[0].wards;
      for (let i = 0; i < listWard.length; i++) {
        this.barChartLabels.push(listWard[i].name);
      }
      console.log(this.barChartLabels);
    }
  }
  loadDataChart(index) {
    // debugger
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
        console.log(this.dataChartGenerateAll);
      }
    }
    // if (this.typeLocation == '') {

    //   let time = this.time;
    //   for (let u = 0; u < countCri; u++) {
    //     dataTableGenerate = [];
    //     for (let i = 0; i < time.length; i++) {
    //       let stringCode = time[i] + '_' + this.cri.values[u].code;
    //       var value = this.checkValue(stringCode);

    //       dataTableGenerate.push(value);
    //     }
    //     this.dataChartGenerateAll.push(dataTableGenerate);
    //     console.log(this.dataChartGenerateAll);
    //   }
    // }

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
      console.log(this.dataChartGenerateAll);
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
      console.log(this.barChartData);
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
    if (this.modelCode == 3) {
      this.loadDataChart3(item.code);
      console.log(item, idx)
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }

    }

    if (this.modelCode == 4) {
      this.loadDataChart(item.code);
      console.log(item, idx)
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
        console.log(this.dataChartGenerateAll);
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
        console.log(this.dataChartGenerateAll);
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
        console.log(this.dataChartGenerateAll);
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

      console.log(this.barChartData);
      this.loadChart();
    }
    if (this.typeLocation == 'district') {

      this.barChartData = [];
      for (let i = 0; i < this.location.length; i++) {
        let stringCode = this.location[i].code;
        var value = this.checkValue(stringCode);

        this.barChartData.push(value);
      }
      console.log(this.barChartData);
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
      console.log(this.barChartData);
      this.loadChart();
    }
  }
  // loadData3(data) {
  //   this.titleStatictis = data;
  //   this.selectItem(data[0], 0);
  //   console.log(data[0]);
  // }
  // loadData2(data) {
  //   // debugger
  //   var countCri = data[0].child.length;
  //   var dataModel = [];
  //   for (let u = 0; u < countCri; u++) {
  //     var b = [];
  //     for (let i = 0; i < data.length; i++) {
  //       var a = data[i].child;
  //       b.push(a[u].sum)
  //     }
  //     dataModel.push(b);
  //   }
  //   this.setModel(data, dataModel)

  // }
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
  // setModel(data, dataModel) {
  //   this.barChartLabels = [];
  //   for (let i = 0; i < data.length; i++) {
  //     this.barChartLabels.push(data[i].value)
  //   }
  //   let label = data[0].child;
  //   var dataSets = [];
  //   for (let i = 0; i < label.length; i++) {
  //     this.labelCri.push(label[i].value)
  //     let data = {
  //       label: label[i].value,
  //       data: dataModel[i],
  //       backgroundColor: backGroundColor[i],
  //       borderColor: borderColor[i],
  //       borderWidth: 1
  //     };
  //     dataSets.push(data);
  //   }
  //   this.loadChart2(dataSets)
  // }
  // loadData(data) {
  //   for (let i = 0; i < data.length; i++) {
  //     this.barChartData.push(data[i].sum);
  //     this.barChartLabels.push(data[i].value)
  //   }
  //   this.loadChart();
  // }
  loadChart2(data) {
    if (this.myCharts != undefined) {
      this.myCharts.destroy();
    }
    this.myCharts = new Chart('myChart', {
      type: 'bar',
      options: {
        plugins: {
          title: {
            display: true,
          },
        },
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true
            }
          }]
        },
        responsive: true,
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
    console.log(this.barChartData);
    this.myCharts = new Chart('myChart', {
      type: 'bar',
      options: {
        legend: {
          display: false
        },
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true
            }
          }]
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



