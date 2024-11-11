
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ChangeURLModel } from '@app/shared/models/global.model';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { criteria } from '../../shared/sharemodles/models';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { ObjClassModel } from '@app/shared/models/main.model';
import { isBNH } from '@app/core/lib/check-province-code';

@Component({
  selector: 'stats-tabs-count',
  templateUrl: './tabs-count.component.html',
  styleUrls: ['./tabs-count.component.scss']
})
export class TabsCountComponent implements OnInit {

  //#region Input, Output

  @Input() objClass: ObjClassModel;
  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    if (data != null) {
      this.currentSelect = data.id;
      this.titleStatictis = [];
      this.typeLocation = '';
      this.title = '';
      this.dataStatistic = data.statistic;
      this.statistic = data.dataStatistic.statistic;
      this.location = data.dataStatistic.structure.districts;
      this.cri = data.dataStatistic.structure.criteria;
      this.times = data.dataStatistic.structure.times;
      this.objectClass = data.dataStatistic.structure.objClass?.name;
      this.show = true;

      if (this.cri != null && this.location != null && this.times != null) {
        this.modelCode = 4;
        this.titleStatictis = this.times;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.selectItem(data.item, data.id);

      }
      if (this.cri == null && this.location != null && this.times != null) {
        this.modelCode = 3;
        this.titleStatictis = data.dataStatistic.structure.times;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.selectItem(data.item, data.id);

      }
      if (this.cri != null && this.location == null && this.times != null) {
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData2();
      }
      if (this.cri != null && this.location != null && this.times == null) {
        this.modelCode = 2;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri == null && this.location == null && this.times != null) {
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri == null && this.location != null && this.times == null) {
        this.modelCode = 2;
        this.checkDisOrWard(this.location);
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri != null && this.location == null && this.times == null) {
        this.modelCode = 2;
        this.getObjectKey(this.cri);
        this.generateData21();
      }
      if (this.cri == null && this.location == null && this.times == null) {
        this.modelCode = 2;
        this.getObjectKey(null);
        this.generateDataAll();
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

  @Output() onViewDetailStatistic = new EventEmitter<any>();

  //#endregion

  //#region Const

  readonly isBNH = isBNH;

  //#endregion

  //#region Variable

  private _data: any = null;

  dataTableChild = [];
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

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //#endregion

  //#region Constructor

  constructor(private reported: ReportService,
    public toast: ToastrService,
    public basicService: BasicService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute
  ) {

  }

  //#endregion

  //#region Lifecycle Hook

  public ngOnInit() {

  }

  //#endregion

  //#region Event

  handleViewDetailStatistic(event) {
    if (event?.value || event?.value === 0) {
      this.onViewDetailStatistic.emit(event);
    } else return;
    
  }

  //#endregion

  //#region Data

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
          const extra = { 
            time: index,
            criteriaCode: cri[u].code,
            districtCode: this.location[i].code,
          };
          const value = this.checkValue(stringCode, extra);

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
          
          const extra = { 
            time: index,
            criteriaCode: cri[u].code,
            districtCode: codeDis,
            wardCode: ward[i].code,
          };

          const value = this.checkValue(stringCode, extra);

          dataTableGenerate.push(value);
        }
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
    this.addTotal(this.dataTableGenerateAll)

  }

  generateData3(index) {
    let dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    if (this.typeLocation == 'district') {
      for (let i = 0; i < this.location.length; i++) {
        dataTableGenerate = [];
        dataTableGenerate.push(this.location[i].name);
        let stringCode = index + '_' + this.location[i].code;
          
        const extra = { 
          time: index,
          districtCode: this.location[i].code,
        };

        const value = this.checkValue(stringCode, extra);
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
          
        const extra = { 
          time: index,
          districtCode: codeDis,
          wardCode: ward[i].code,
        };

        const value = this.checkValue(stringCode, extra);
        dataTableGenerate.push(value);
        this.dataTableGenerateAll.push(dataTableGenerate);
      }
    }
    this.addTotal(this.dataTableGenerateAll)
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

            const extra = {
              criteriaCode: cri[u].code,
              districtCode: this.location[i].code,
            }

            const value = this.checkValue(stringCode, extra);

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

          const extra = {
            districtCode: this.location[i].code,
          }

          const value = this.checkValue(stringCode, extra);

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

            const extra = {
              criteriaCode: cri[u].code,
              districtCode: disCode,
              wardCode: location[i].code,
            }

            const value = this.checkValue(stringCode, extra);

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

          const extra = {
            districtCode: disCode,
            wardCode: location[i].code,
          }

          const value = this.checkValue(stringCode, extra);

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

          const extra = {
            time: this.times[i].code,
          }

          const value = this.checkValue(stringCode, extra);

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

          const extra = {
            criteriaCode: cri[i].code,
          }

          const value = this.checkValue(stringCode, extra);

          dataTableGenerate.push(value);

          this.dataTableGenerateAll.push(dataTableGenerate);
        }
      }
    }
    this.addTotal(this.dataTableGenerateAll);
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

        const extra = {
          time: this.times[i].code,
          criteriaCode: cri[u].code,
        }

        const value = this.checkValue(stringCode, extra);

        dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(dataTableGenerate);
    }
    this.addTotal(this.dataTableGenerateAll)

  }

  generateDataAll() {
    this.dataTableGenerateAll = [];
    const dataTableGenerate = [];
    dataTableGenerate.push('Tất cả');
    const value = this.checkValue('_');
    dataTableGenerate.push(value);
    this.dataTableGenerateAll.push(dataTableGenerate);
  }

  //#endregion

  //#region Method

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
    this.title = this.title + ' của ' + (this.objClass?.name ?? this.objectClass);
    this.checkTitleArea();
  }

  checkTitleArea() {
    if (this.typeLocation == 'district') {
      this.title = this.title + ' thuộc địa bàn tỉnh ' + GlobalVariables.provinceName;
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

  checkValue(stringCode, extra: any = {}) {
    const timeType = this.dataStatistic.timeType?.toLowerCase();
    const { criteriaCode, time, districtCode, wardCode } = extra;
    const detailStatistic = { ... this.dataStatistic };
    
    detailStatistic.criteriaExtraCode = criteriaCode;
    detailStatistic.districtCode = districtCode;
    detailStatistic.wardCode = wardCode;

    if (time) {
      const year = time.substr(0, 4);
      switch (timeType) {
        case 'year':
          detailStatistic.year = Number(year);
          break;
        case 'quarter':
          const quarter = time.substr(4, 1);
          detailStatistic.year = Number(year);
          detailStatistic.quarter = Number(quarter);
          break;
        case 'month':
          const month = time.substr(4, 2);
          detailStatistic.year = Number(year);
          detailStatistic.month = Number(month);
          break;
      }
    }

    for (let i = 0; i < this.statistic.length; i++) {
      if (this.statistic[i].code == stringCode) {
        this.statistic[i].extra = detailStatistic;
        // return this.statistic[i].value
        return this.statistic[i];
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

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // }, {
    //   key: "sort",
    //   value: this.sort
    // }, {
    //   key: "sortBy",
    //   value: this.sortBy
    // }, {
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

  this.basicService.setParamsURL({
    page: this.page,
    sort: this.sort,
    sortBy: this.sortBy,
    searchKey: this.searchKey
  });
    
  }

  savePDF() {
    this.reported.generatePdf("exportTableCount");
  }

  saveExcel() {
    this.reported.callExcel(this.dataStatistic).subscribe(res => {
      var file = new File([res], 'excel.xlsx', { type: res.type });
      const url = window.URL.createObjectURL(file);
      var link = document.createElement('a');
      link.href = url;
      link.download = this.title;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();

      }, 100)
    }, error => {
      this.toast.error(error.message);
    });
  }

  saveWord() {
    this.reported.callWord(this.dataStatistic).subscribe(res => {
      var file = new File([res], 'word.docx', { type: res.type });
      const url = window.URL.createObjectURL(file);
      var link = document.createElement('a');
      link.href = url;
      link.download = this.title;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();

      }, 100)
    }, error => {
      this.toast.error(error.message);
    });
  }

  addTotal(data) {
    if (!data?.length) return;
    
    let dataTableGenerate = [];
    dataTableGenerate.push('Tổng')
    let a = data[0].length;
    for (let i = 1; i < a; i++) {
      let total = 0;
      for (let u = 0; u < data.length; u++) {
        let b = data[u]
        // total = total + b[i]
        total = total + b[i].value;
      }
      dataTableGenerate.push(total);
    }
    this.dataTableGenerateAll.push(dataTableGenerate);
  }

  //#endregion
}
