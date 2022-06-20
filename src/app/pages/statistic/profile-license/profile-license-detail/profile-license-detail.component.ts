import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../shared/services/report.service';
import { dataPBDoc } from '../../shared/sharemodles/models';

@Component({
  selector: 'profile-license-detail',
  templateUrl: './profile-license-detail.component.html',
  styleUrls: ['./profile-license-detail.component.scss']
})
export class ProfileLicenseDetailComponent implements OnInit {

  //#region Input, Output

  @ViewChild('tabset')
  private ngbNav: NgbNav;

  @Input()
  get data(): dataPBDoc { return this._data; }
  set data(data: dataPBDoc) {
    if (data != null) {
      this.criteria = data.data.structure.criteria.values;
      this.time = data.data.structure.times;
      this.statistic = data.data.statistic;
      this.department = data.data.structure.departments;
      this.type = data.type;
      this.title = data.title;
      this.loadAll(data);
    }
    if (data == null) {
      this.dataCount = null;
      this.dataChart = null;
      this.dataRecord = null;
      this.title = null;
    }
  }

  //#endregion

  //#region Constant

  readonly COUNT_DATA_ID = 'countData';
  readonly CHART_ID = 'chart';
  readonly DATA_TABLE_ID = 'dataTable';

  //#endregion

  //#region Variable

  private _data: dataPBDoc = null;

  activeTab: string;
  statistic = [];
  statisticTitle = [];
  department = [];
  criteria = [];
  time = [];
  objectData = [];
  dataTableGenerate = [];
  dataCount: any;
  dataChart: any;
  title: string;
  dataRecord: any;
  type: string;
  dataTableGenerateAll: any;
  recordItemSelected: any;

  //#endregion

  //#region Constructor

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {

  }

  //#endregion

  //#region Event

  handleTabChange($event) {
    this.activeTab = $event.nextId;
    if (this.activeTab !== this.DATA_TABLE_ID) {
      this.recordItemSelected = undefined;
    }
  }

  handleViewDetailStatistic(event) {
    if (!this.ngbNav) return;
    this.recordItemSelected = event;
    this.ngbNav.select(this.DATA_TABLE_ID);
  }

  //#endregion

  //#region Data

  async loadAll(data) {
    this.objectDataCovert();

    const listCriteria = data?.cri || [];
    const listStatistic = data?.data?.statistic || [];
    const listValue = [];
    for (let itemCriteria of listCriteria) {
      const itemStatistic = listStatistic.find(element => element.code === itemCriteria.code);
      if (itemStatistic) {
        const item = {
          code: itemCriteria.code,
          name: itemCriteria.name,
          value: itemStatistic.value
        }
        listValue.push(item);
      }
    }

    let b = await this.generate(data);
    this.dataRecord = {
      cri: data.cri,
      static: data.static,
      title: this.title,
      type: this.type,
      count: data.data.statistic,
      fullData: listValue,
    }
    this.dataCount = {
      table: this.dataTableGenerateAll,
      objectKey: this.objectData,
      title: this.title,
      static: data.static,
      type: this.type,
      fullData: listValue,
    }
    this.dataChart = {
      table: this.dataTableGenerateAll,
      objectKey: this.objectData,
      statisticTitle: this.statisticTitle,
      title: this.title,
      fullData: listValue,
    }
  }

  //#endregion

  //#region Method

  objectDataCovert() {
    this.objectData = [];
    if (this.time != null) {
      this.objectData.push("");
      for (let i = 0; i < this.criteria.length; i++) {
        this.objectData.push(this.criteria[i].name);
      }
    }
    else {
      for (let i = 0; i < this.criteria.length; i++) {
        this.objectData.push(this.criteria[i].name);
      }
    }

  }

  generate(data) {
    var stringCode;
    this.dataTableGenerate = [];
    this.dataTableGenerateAll = [];
    this.statisticTitle = [];
    if (this.time != null) {
      for (let i = 0; i < this.time.length; i++) {
        this.dataTableGenerate.push(this.time[i].name);
        this.statisticTitle.push(this.time[i].name);
        stringCode = this.time[i].code;
        this.checkDepartment(stringCode);
      }
    }
    else {
      this.checkDepartment("");
    }
  }

  checkValue(stringCode) {
    for (let i = 0; i < this.statistic.length; i++) {
      if (this.statistic[i].code == stringCode) {
        return this.statistic[i].value
      }
    }
  }

  checkDepartment(code) {
    if (this.department != null) {
      for (let u = 0; u < this.criteria.length; u++) {
        let stringCode = code + '_' + this.department[0].code + '_' + this.criteria[u].code;
        stringCode = stringCode.replace(/^\_+/g, '')
        var value = this.checkValue(stringCode);
        this.dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(this.dataTableGenerate);
      this.dataTableGenerate = [];
    }
    else {
      for (let u = 0; u < this.criteria.length; u++) {
        let stringCode = code + '_' + this.criteria[u].code;
        stringCode = stringCode.replace(/^\_+/g, '')
        var value = this.checkValue(stringCode);
        this.dataTableGenerate.push(value);
      }
      this.dataTableGenerateAll.push(this.dataTableGenerate);
      this.dataTableGenerate = [];
    }
  }

  //#endregion
}