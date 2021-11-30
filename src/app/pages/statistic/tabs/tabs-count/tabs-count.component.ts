
import { Component, Input, OnInit } from '@angular/core';
import { Basic } from '@app/core/lib/basic';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { criteria, dataexample } from '../../shared/sharemodles/models';

@Component({
  selector: 'stats-tabs-count',
  templateUrl: './tabs-count.component.html',
  styleUrls: ['./tabs-count.component.scss']
})
export class TabsCountComponent implements OnInit {
  // dataTable = [];
  // filterData = [];
  // dataTableFilter = [];
  // dataTableParent = [];
  dataTableChild = [];
  // allDataTable = [];
  dataStatistic: any;
  location = [];
  cri: criteria;
  objectClass: string;
  modelCode: number;
  currentSelect;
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
  show: boolean = false;
  sort: string = "desc";
  sortBy: string = "createdAt";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    // debugger
    if (data != null) {
      // this.selectItem(data.item, data.id);
      this.currentSelect = data.id;
      this.titleStatictis = [];
      this.typeLocation = '';
      this.title = '';
      this.dataStatistic= data.statistic;
      this.statistic = data.dataStatistic.statistic;
      this.location = data.dataStatistic.structure.districts;
      this.cri = data.dataStatistic.structure.criteria;
      this.times = data.dataStatistic.structure.times;
      this.objectClass = data.dataStatistic.structure.objClass.name;
      this.show = true;
      // console.log(res);

      if (this.cri != null && this.location != null && this.times != null) {
        // this.show = true;
        this.modelCode = 4;
        this.titleStatictis = this.times;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.selectItem(data.item, data.id);

        // this.selectItem(this.titleStatictis[this.currentSelect], this.currentSelect);
      }
      if (this.cri == null && this.location != null && this.times != null) {
        // this.show = true;
        this.modelCode = 3;
        this.titleStatictis = data.dataStatistic.structure.times;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.selectItem(data.item, data.id);

        // this.selectItem(this.titleStatictis[this.currentSelect], this.currentSelect);
      }
      if (this.cri != null && this.location == null && this.times != null) {
        // this.show = true;
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData2();
      }
      if (this.cri != null && this.location != null && this.times == null) {
        // this.show = true;
        this.modelCode = 2;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri == null && this.location == null && this.times != null) {
        // this.show = true;
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri == null && this.location != null && this.times == null) {
        // this.show = true;
        this.modelCode = 2;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri != null && this.location == null && this.times == null) {
        // this.show = true;
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      this.generateTitle();
    }
    if (data == null) {
      this.title = '';
      this.titleStatictis = [];
      this.objectData = [];
      this.show = false;
      this.dataTableGenerateAll = [];
    }
  }
  private _data: any = null;

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService
  ) {

  }


  public ngOnInit() {
    // this.reported.statisticOb.subscribe((res: any) => {
    //   if (res != '') {
    //     this.dataStatistic = res;
    //   }
    // })
    // this.reported.dataTableOb.subscribe((res: any) => {
    //   if (res == 'change') {
    //     this.title = '';
    //     this.titleStatictis = [];
    //     this.objectData = [];
    //     this.show = false;
    //     this.dataTableGenerateAll = [];
    //     return;
    //   }
    //   if (res != '' && res != 'change') {
    //     this.titleStatictis = [];
    //     this.typeLocation = '';
    //     this.title = '';
    //     this.statistic = res.data.statistic;
    //     this.location = res.data.structure.districts;
    //     this.cri = res.data.structure.criteria;
    //     this.times = res.data.structure.times;
    //     this.objectClass = res.data.structure.objClass.name;
    //     this.show = true;
    //     // console.log(res);

    //     if (this.cri != null && this.location != null && this.times != null) {
    //       // this.show = true;
    //       this.modelCode = 4;
    //       this.titleStatictis = this.times;
    //       this.checkDisOrWard(this.location);
    //       this.getObjectKey(this.cri);
    //       this.selectItem(this.titleStatictis[this.currentSelect], this.currentSelect);
    //     }
    //     if (this.cri == null && this.location != null && this.times != null) {
    //       // this.show = true;
    //       this.modelCode = 3;
    //       this.titleStatictis = res.data.structure.times;
    //       this.checkDisOrWard(this.location);
    //       this.getObjectKey(this.cri);
    //       this.selectItem(this.titleStatictis[this.currentSelect], this.currentSelect);
    //     }
    //     if (this.cri != null && this.location == null && this.times != null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.getObjectKey(this.cri);
    //       this.generateData2();
    //     }
    //     if (this.cri != null && this.location != null && this.times == null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.checkDisOrWard(this.location);
    //       this.getObjectKey(this.cri);
    //       this.generateData21();
    //     }
    //     if (this.cri == null && this.location == null && this.times != null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.getObjectKey(this.cri);
    //       this.generateData21();
    //     }
    //     if (this.cri == null && this.location != null && this.times == null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.checkDisOrWard(this.location);
    //       this.getObjectKey(this.cri);
    //       this.generateData21();
    //     }
    //     if (this.cri != null && this.location == null && this.times == null) {
    //       // this.show = true;
    //       this.modelCode = 2;
    //       this.getObjectKey(this.cri);
    //       this.generateData21();
    //     }
    //     this.generateTitle();

    //   }
    // });

  }
  generateTitle() {
    this.title = "Thống kê số lượng";
    if (this.cri != null) {
      let cri = this.cri.name;
      this.title = this.title + ' theo ' + cri.toLowerCase();
      this.checkTitleClass();
    }
    else { this.checkTitleClass(); }
  }
  checkTitleClass() {
    this.title = this.title + ' của ' + this.objectClass;
    this.checkTitleArea();
  }
  checkTitleArea() {

    if (this.typeLocation == 'district') {
      this.title = this.title + ' thuộc địa bàn tỉnh Bình Dương';
      this.checkTitleTime();
    }
    if (this.typeLocation == 'ward') {
      let Ward = this.location[0].wards;
      if (this.location.length == 1) {
        if (Ward.length == 1) {
          this.title = this.title + ' thuộc ' + Ward[0].name + ' ' + this.location[0].name;
          this.checkTitleTime();
        }
        else {
          this.title = this.title + ' thuộc ' + this.location[0].name;
          this.checkTitleTime();
        }
      }
    }
    if (this.typeLocation == '') {
      this.checkTitleTime();
    }
  }
  checkTitleTime() {
    if (this.times != null) {
      let time = this.times[0].name;
      if (this.times.length == 1) {
        this.title = this.title + ' ' + this.times[0].name.toLowerCase();

      }
      else {
        if (time != null && time.includes('Năm')) {
          this.title = this.title + ' tất cả các năm.';
        }
        if (time != null && time.includes('Tháng')) {
          let index = time.indexOf("/");
          let length = time.length;
          let year = time.slice(index + 1, length)
          this.title = this.title + ' tất cả các tháng năm ' + year;
        }
        if (time != null && time.includes('Quý')) {
          let index = time.indexOf("/");
          let length = time.length;
          let year = time.slice(index + 1, length)
          this.title = this.title + ' tất cả các quý năm ' + year;
        }
      }
    }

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

    this.itemClicked = -1;
    if (this.modelCode == 3) {

      if (this.itemClicked === idx) { this.itemClicked = -1; }
      else { this.itemClicked = idx; }
      this.generateData3(time.code)

    }
    if (this.modelCode == 4) {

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
    try {
      this.reported.callExcel(this.dataStatistic).subscribe(res => {

        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.title;

        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        setTimeout(() => {
          // debugger
          window.URL.revokeObjectURL(url);
          link.remove();

        }, 100
        )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }

  }
  // RowSelected(e, idx) {

  //   this.rowClicked = -1;
  //   if (this.rowClicked === idx) this.rowClicked = -1;
  //   else this.rowClicked = idx;
  //   this.dataTableChild = e.child;
  //   this.objectDataChild = Basic.lowercaseFirstLetter(e.child[0].type);

  // }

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
