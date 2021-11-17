import { Component, Input, OnInit } from '@angular/core';
import { GenderComponent } from '@app/pages/category/shared-category/gender/gender.component';

@Component({
  selector: 'report-detail',
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.scss']
})
export class ReportDetailComponent implements OnInit {
  activeTab: string;
  itemClicked: any;
  titleStatictis = [];
  typeLocation: string;
  statistic: any;
  location: any;
  cri: any;
  times: any;
  objectClass: string;
  title: string = '';
  outData: any = null;
  currentSelect: number = 0;
  statisticData: any = null;
  _statisticData: any = null;

  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    if (data != null) {
      this.titleStatictis = [];
      this.currentSelect = 0;
      this.statistic = data.statistic;
      this.location = data.structure.districts;
      this.cri = data.structure.criteria;
      this.times = data.structure.times;
      this.objectClass = data.structure.objClass.name;
      this.checkDisOrWard(this.location);
      this.generateTitle();
      if (this.cri != null && this.location != null && this.times != null || this.cri == null && this.location != null && this.times != null) {
        this.titleStatictis = this.times;
        this.genderStatisticTitle();

        // console.log(this.titleStatictis);
        this.selectItem(this.titleStatictis[this.currentSelect], this.currentSelect)
      }
    }
    if (data == null) {
      this.titleStatictis = [];
      this.typeLocation = '';
      this.title = '';
    }
  }
  private _data: any = null;

  @Input()
  get statisticAPI(): any { return this._statisticAPI; }
  set statisticAPI(data: any) {
    if (data != null) {
      this._statisticData = data;
      this.statisticData = { data: data };

    }
    if (data == null) {
      this.statisticData = null;
    }
  }
  private _statisticAPI: any = null;
  constructor() { }

  ngOnInit(): void {
  }
  genderStatisticTitle() {
    console.log(this.titleStatictis);
    for (let i = 0; i < this.titleStatictis.length; i++) {
      let arr = this.titleStatictis[i].name.split('/');
      this.titleStatictis[i].name=arr[0];
    }
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    // let url =this.router.url;
    //this.location.replaceState('statistic/create/' + this.active);
  }
  selectItem(time, idx) {
    this.itemClicked = -1;
    this.currentSelect = idx;
    this.checkCurrentSelect();
    this.outData = {
      item: time,
      id: idx
    }
    if (this.itemClicked === idx) { this.itemClicked = -1; }
    else { this.itemClicked = idx; }
  }
  checkCurrentSelect() {
    if (this.titleStatictis.length > 1) {
      if (this._statisticData.timeType == "Quarter") {
        this._statisticData.quarter = this.currentSelect + 1;
        this.statisticData = { data: this._statisticData };
      }
      if (this._statisticData.timeType == "Month") {
        this._statisticData.month = this.currentSelect + 1;
        this.statisticData = { data: this._statisticData };
      }
      if (this._statisticData.timeType == "Year") {

      }
    }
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
    if (data == null) return
    if (data.length > 1) {
      this.typeLocation = 'district';
    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
    }
  }
}
