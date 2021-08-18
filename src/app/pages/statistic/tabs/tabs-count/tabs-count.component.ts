import { newArray } from '@angular/compiler/src/util';
import { Component, OnInit } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { KeyObject } from 'crypto';
import { keys } from 'highcharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { jsPdfTable } from '../../shared/sharemodles/font';
import { dataexample } from '../../shared/sharemodles/models';

@Component({
  selector: 'stats-tabs-count',
  templateUrl: './tabs-count.component.html',
  styleUrls: ['./tabs-count.component.scss']
})
export class TabsCountComponent implements OnInit {
  dataTable = [];
  filterData = [];
  dataTableFilter = [];
  dataTableParent = [];
  dataTableChild = [];
  allDataTable = [];

  location = [];
  cri = [];

  modelCode: number;
  rowClicked;
  itemClicked;
  title: string;
  objectData = [];
  dataTableGenerateAll = [];
  times = [];
  typeLocation: string = '';
  objectDataChild = "";
  page: number = 1;
  pageSize: number = 10;
  statistic = [];
  searchKey: string = "";
  titleStatictis = [];

  sort: string = "desc";
  sortBy: string = "createdAt";


  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService
  ) {

  }


  public ngOnInit() {

    this.reported.dataTableOb.subscribe((res: any) => {
      if (res != '') {

        this.titleStatictis = [];
        this.typeLocation = '';

        this.statistic = res.data.statistic;
        this.title = res.data.title;
        this.location = res.data.structure.districts;
        this.cri = res.data.structure.criteria;
        this.times = res.data.structure.times;

        if (res.data.structure.criteria != null && res.data.structure.districts != null && res.data.structure.times != null) {
          console.log(res);
          this.modelCode = 4;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          this.titleStatictis = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.getObjectKey(this.cri);
          this.selectItem(this.titleStatictis[0], 0);
        }
        if (res.data.structure.criteria == null && res.data.structure.districts != null && res.data.structure.times != null) {
          console.log(res);
          this.modelCode = 3;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          this.titleStatictis = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.getObjectKey(this.cri);
          this.selectItem(this.titleStatictis[0], 0);
        }
        if (res.data.structure.criteria != null && res.data.structure.districts == null && res.data.structure.times != null) {
          console.log(res);
          this.modelCode = 2;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          // this.times = res.data.structure.times;
          this.getObjectKey(this.cri);
          this.generateData2();
        }
        if (res.data.structure.criteria != null && res.data.structure.districts != null && res.data.structure.times == null) {
          console.log(res);
          this.modelCode = 2;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          // this.times = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.getObjectKey(this.cri);
          this.generateData21();
        }
        if (res.data.structure.criteria == null && res.data.structure.districts == null && res.data.structure.times != null) {
          console.log(res);
          this.modelCode = 2;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          // this.times = res.data.structure.times;
          // this.checkDisOrWard(this.location);
          this.getObjectKey(this.cri);
          this.generateData21();
        }
        if (res.data.structure.criteria == null && res.data.structure.districts != null && res.data.structure.times == null) {
          console.log(res);
          this.modelCode = 2;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          // this.times = res.data.structure.times;
          this.checkDisOrWard(this.location);
          this.getObjectKey(this.cri);
          this.generateData21();
        }
        if (res.data.structure.criteria != null && res.data.structure.districts == null && res.data.structure.times == null) {
          console.log(res);
          this.modelCode = 2;
          // this.statistic = res.data.statistic;
          // this.title = res.data.title;
          // this.location = res.data.structure.districts;
          // this.cri = res.data.structure.criteria;
          // this.times = res.data.structure.times;
          this.getObjectKey(this.cri);
          this.generateData21();
        }
      }
    });
  }
  checkDisOrWard(data) {

    if (data.length > 1) {
      this.typeLocation = 'district';
    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
    }
  }
  getObjectKey(data) {
    this.objectData = [];
    if (this.typeLocation == 'district') {
      this.objectData.push('Quận/Huyện');
      if (data == null) {
        this.objectData.push("Số lượng");
      }
      else {
        for (let i = 0; i < data.values.length; i++) {
          this.objectData.push(data.values[i].name);
        }
      }

    }
    if (this.typeLocation == 'ward') {
      this.objectData.push('Phường/Xã');
      if (data == null) {
        this.objectData.push("Số lượng");
      }
      else {
        for (let i = 0; i < data.values.length; i++) {
          this.objectData.push(data.values[i].name);
        }
      }
    }
    if (this.typeLocation == '') {
      if (this.times != null) {
        this.objectData.push('Thời gian');
        if (data == null) {
          this.objectData.push("Số lượng");
        }
        else {
          for (let i = 0; i < data.values.length; i++) {
            this.objectData.push(data.values[i].name);
          }
        }
      }
      else {
        this.objectData.push("Tiêu chí");
        this.objectData.push("Số lượng");
      }

    }
  }
  generateData(index) {

    let dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    let cri = this.cri.values;
    if (this.typeLocation == 'district') {
      for (let i = 0; i < this.location.length; i++) {
        dataTableGenerate = [];
        dataTableGenerate.push(this.location[i].name);
        for (let u = 0; u < cri.length; u++) {
          let stringCode = index + '_' + this.location[i].code + '_' + cri[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
    if (this.typeLocation == 'ward') {
      let codeDis = this.location[0].code;
      let ward = this.location[0].wards;
      for (let i = 0; i < ward.length; i++) {
        dataTableGenerate = [];
        dataTableGenerate.push(ward[i].name);
        for (let u = 0; u < cri.length; u++) {
          let stringCode = index + '_' + codeDis + '_' + ward[i].code + '_' + cri[u].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
        }
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
  }
  checkValue(stringCode) {
    for (let i = 0; i < this.statistic.length; i++) {
      if (this.statistic[i].code == stringCode) {
        return this.statistic[i].value
      }
    }
  }

  generateData3(index) {
    let dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    if (this.typeLocation == 'district') {
      for (let i = 0; i < this.location.length; i++) {
        dataTableGenerate = [];
        dataTableGenerate.push(this.location[i].name);
        let stringCode = index + '_' + this.location[i].code;
        var value = this.checkValue(stringCode);
        dataTableGenerate.push(value);
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
    if (this.typeLocation == 'ward') {
      let codeDis = this.location[0].code;
      let ward = this.location[0].wards;
      for (let i = 0; i < ward.length; i++) {
        dataTableGenerate = [];
        dataTableGenerate.push(ward[i].name);
        let stringCode = index + '_' + codeDis + '_' + ward[i].code;
        var value = this.checkValue(stringCode);
        dataTableGenerate.push(value);
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
  }
  selectItem(time, idx) {
    // debugger
    this.itemClicked = -1;
    if (this.modelCode == 3) {
      console.log(time)
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }
      this.generateData3(time.code)

    }
    if (this.modelCode == 4) {
      // console.log(time)
      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }
      this.generateData(time.code)
    }


  }
  generateData21() {
    let dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    if (this.typeLocation == 'district') {
      if (this.cri != null) {
        let cri = this.cri.values;
        for (let i = 0; i < this.location.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(this.location[i].name);
          for (let u = 0; u < cri.length; u++) {
            let stringCode = this.location[i].code + '_' + cri[u].code;
            var value = this.checkValue(stringCode);

            dataTableGenerate.push(value);
          }
          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
      else {
        for (let i = 0; i < this.location.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(this.location[i].name);
          let stringCode = this.location[i].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }

    }
    if (this.typeLocation == 'ward') {
      if (this.cri != null) {
        let cri = this.cri.values;
        let location = this.location[0].wards;
        let disCode = this.location[0].code;
        for (let i = 0; i < location.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(location[i].name);
          for (let u = 0; u < cri.length; u++) {
            let stringCode = disCode + '_' + location[i].code + '_' + cri[u].code;
            var value = this.checkValue(stringCode);

            dataTableGenerate.push(value);
          }
          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
      else {
        let location = this.location[0].wards;
        let disCode = this.location[0].code;
        for (let i = 0; i < location.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(location[i].name);
          let stringCode = disCode + '_' + location[i].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);
          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
    }
    if (this.typeLocation == '') {
      if (this.cri == null) {
        for (let i = 0; i < this.times.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(this.times[i].name);

          let stringCode = this.times[i].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);

          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
      else {
        let cri = this.cri.values;
        for (let i = 0; i < cri.length; i++) {
          dataTableGenerate = [];
          dataTableGenerate.push(cri[i].name);

          let stringCode = cri[i].code;
          var value = this.checkValue(stringCode);

          dataTableGenerate.push(value);

          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
    }


  }
  generateData2() {
    let dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    let cri = this.cri.values;

    for (let i = 0; i < this.times.length; i++) {
      dataTableGenerate = [];
      dataTableGenerate.push(this.times[i].name);
      for (let u = 0; u < cri.length; u++) {
        let stringCode = this.times[i].code + '_' + cri[u].code;
        var value = this.checkValue(stringCode);

        dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(dataTableGenerate);
    }
  }

  // changePage() {
  //   this.dataTable = this.allDataTable.map((user, i) => ({ id: i + 1, ...user }))
  //   .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  // }



  // getListRecord(searchKey) {
  //   try {
  //     this.reported.getListDataStatistic(searchKey).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       // bug
  //       result.code = 0;
  //       if (result.code == 0) {
  //         // this.dataTable = result.data;
  //         this.allDataTable = this.dataExample.data.list;
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  // loadData(page: number, sort: string, sortBy: string, searchKey: string) {
  //   try {
  //     this.reported.getListPagingStaticList(page, sort, sortBy, searchKey).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       //bug
  //       result.code = 0;
  //       if (result.code == 0) {
  //         this.changeUrl();
  //         this.getListRecord(searchKey);
  //         if (result.data) {
  //           // this.dataTable = result.data;
  //           this.dataTable = this.dataExample.data.list;
  //         }
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    }, {
      key: "sort",
      value: this.sort
    }, {
      key: "sortBy",
      value: this.sortBy
    }, {
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  savePDF() {
    this.reported.generatePdf("exportTableCount");
  }
  saveExcel() {
    this.reported.generateExcel(this.dataTable)
  }
  RowSelected(e, idx) {
    console.log(e)
    this.rowClicked = -1;
    if (this.rowClicked === idx) this.rowClicked = -1;
    else this.rowClicked = idx;
    this.dataTableChild = e.child;
    this.objectDataChild = Basic.lowercaseFirstLetter(e.child[0].type);

  }
  // search(event) {
  //   let a = event.search_string;
  //   let sear = a.trim().toLowerCase();
  //   console.log(a);
  //   if (a == '') {
  //     this.dataTableFilter = this.allDataTable;

  //   }
  //   else {
  //     this.filterData = this.allDataTable.filter(x => {
  //       let row = x;
  //       for (let key of this.objectData) {
  //         let cell = row[key];
  //         if (cell != null) {
  //           let cell = row[key].toString().toLowerCase()
  //           if (cell.includes(sear)) {
  //             return row
  //           }
  //         }
  //       }
  //     });
  //     this.dataTableFilter = this.filterData;
  //   }
  // }
}
