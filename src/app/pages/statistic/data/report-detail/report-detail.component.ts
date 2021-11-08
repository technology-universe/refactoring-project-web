import { Component, Input, OnInit } from '@angular/core';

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
  outData:any=null;
  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    debugger
    if (data != null) {
      this.statistic = data.statistic;
      this.location = data.structure.districts;
      this.cri = data.structure.criteria;
      this.times = data.structure.times;
      this.titleStatictis = this.times;
      this.objectClass = data.structure.objClass.name;
      this.checkDisOrWard(this.location);
      this.generateTitle();
      if(this.titleStatictis == null) this.titleStatictis =[]; 
      if(this.titleStatictis.length >1 ){
        this.selectItem(this.titleStatictis[0],0)

      }
    }
    if (data == null) {
      this.titleStatictis = [];
      this.typeLocation = '';
      this.title = '';
    }
  }
  private _data: any = null;
  constructor() { }

  ngOnInit(): void {
  }

  changeTab($event) {
    this.activeTab = $event.nextId;
    // let url =this.router.url;
    //this.location.replaceState('statistic/create/' + this.active);
  }
  selectItem(time, idx) {
    this.itemClicked = -1;
    this.outData={
      item:time,
      id:idx
    }
    if (this.itemClicked === idx) { this.itemClicked = -1; }
    else { this.itemClicked = idx; }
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
    if(data == null) return
    if (data.length > 1) {
      this.typeLocation = 'district';
    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
    }
  }
}
