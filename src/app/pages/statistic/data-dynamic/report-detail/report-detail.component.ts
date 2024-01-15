import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { NgbNav } from '@ng-bootstrap/ng-bootstrap';
import { dataCreateApi } from '../../shared/sharemodles/models';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { ObjClassModel } from '@app/shared/models/main.model';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { StatisticTimeType } from '@app/shared/enums/statistic-time-type.enum';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Component({
  selector: 'report-detail',
  templateUrl: './report-detail.component.html',
  styleUrls: ['./report-detail.component.scss'],
})
export class ReportDetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild('tabset')
  private ngbNav: NgbNav;

  @Input()
  get data(): any {
    return this._data;
  }
  set data(data: any) {
    if (data != null) {
      this.objClass = data.objClass;
      this.statisticAPI = data.dataAPI;
      this._statisticAPI = data.dataAPI;
      this._statisticData = data.dataStatistic;
      this.titleStatictis = [];
      this.currentSelect = 0;
      this.statistic = this._statisticData?.statistic;
      this.location = this._statisticData?.structure?.districts;
      this.cri = this._statisticData?.structure?.criteria;
      this.times = this._statisticData?.structure?.times;
      this.objectClass = this._statisticData?.structure?.objClass?.name;

      this.checkDisOrWard(this.location);
      this.generateTitle();
      if (
        (this.cri != null && this.location != null && this.times != null) ||
        (this.cri == null && this.location != null && this.times != null)
      ) {
        this.titleStatictis = this.times;
        this.genderStatisticTitle();

        this.handleSelectItem(
          this.titleStatictis[this.currentSelect],
          this.currentSelect
        );
      } else {
        this.outData = {
          item: this.currentSelect,
          id: this.currentSelect,
          dataStatistic: this._statisticData,
          statistic: this.statisticAPI,
          title: this.title,
        };
      }
      if (!this.objClass.type) {
        this._getObjClassByCode();
      }
    }
    if (data == null) {
      this.titleStatictis = [];
      this.typeLocation = '';
      this.title = '';
      this.statisticAPI = null;
      this.outData = null;
    }
  }

  //#endregion

  //#region Const

  readonly COUNT_DATA_ID = 'countData';
  readonly CHART_ID = 'chart';
  readonly DATA_TABLE_ID = 'dataTable';
  readonly MODEL_TYPE = ModelType;

  //#endregion

  //#region Variable

  private _data: any = null;

  objClass: ObjClassModel;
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
  statisticAPI: dataCreateApi = null;
  _statisticAPI: dataCreateApi = null;
  _statisticData: any = null;
  recordItemSelected: any;

  //#endregion

  //#region Constructor

  constructor(private _layerListService: LayerListService) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSelectItem(time, idx) {
    this.itemClicked = -1;
    this.currentSelect = idx;
    this.checkCurrentSelect();
    this.outData = {
      item: time,
      id: idx,
      dataStatistic: this._statisticData,
      statistic: this.statisticAPI,
      title: this.title,
    };
    if (this.itemClicked === idx) {
      this.itemClicked = -1;
    } else {
      this.itemClicked = idx;
    }
  }

  handleTabChange(event) {
    this.activeTab = event.nextId;
    if (this.activeTab !== this.DATA_TABLE_ID) {
      this.recordItemSelected = undefined;
    }
  }

  handleViewDetailStatistic(event) {
    this.ngbNav.select(this.DATA_TABLE_ID);
    this.recordItemSelected = event;
  }

  //#endregion

  //#region Data

  private _getObjClassByCode() {
    this._layerListService
      .getObjClassByCodeAndSubCode(this.objClass.code, this.objClass.subCode)
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) this.objClass = result.data?.[0];
      });
  }

  //#endregion

  //#region Method

  genderStatisticTitle() {
    for (let i = 0; i < this.titleStatictis.length; i++) {
      let arr = this.titleStatictis[i].name.split('/');
      this.titleStatictis[i].name = arr[0];
    }
  }

  checkCurrentSelect() {
    if (this.titleStatictis.length > 1) {
      if (this._statisticAPI.timeType === StatisticTimeType.Quarter) {
        const data = {
          objClassCode: this._statisticAPI.objClassCode,
          objClassSubCode: this._statisticAPI.objClassSubCode,
          timeType: this._statisticAPI.timeType,
          year: this._statisticAPI.year,
          quarter: this.currentSelect + 1,
          month: this._statisticAPI.month,
          fromDate: this._statisticAPI.fromDate,
          toDate: this._statisticAPI.toDate,
          districtCode: this._statisticAPI.districtCode,
          wardCode: this._statisticAPI.wardCode,
          criteriaCode: this._statisticAPI.criteriaCode,
        };
        this.statisticAPI = data;
      }
      if (this._statisticAPI.timeType === StatisticTimeType.Month) {
        const data = {
          objClassCode: this._statisticAPI.objClassCode,
          objClassSubCode: this._statisticAPI.objClassSubCode,
          timeType: this._statisticAPI.timeType,
          year: this._statisticAPI.year,
          quarter: this._statisticAPI.quarter,
          month: this.currentSelect + 1,
          fromDate: this._statisticAPI.fromDate,
          toDate: this._statisticAPI.toDate,
          districtCode: this._statisticAPI.districtCode,
          wardCode: this._statisticAPI.wardCode,
          criteriaCode: this._statisticAPI.criteriaCode,
        };
        this.statisticAPI = data;
      }
      if (this._statisticAPI.timeType === StatisticTimeType.Year) {
      }
    }
  }

  generateTitle() {
    this.title = 'Thống kê số lượng';
    if (this.cri != null) {
      let cri = this.cri.name;
      this.title = this.title + ' theo ' + cri.toLowerCase();
      this.checkTitleClass();
    } else {
      this.checkTitleClass();
    }
  }

  checkTitleClass() {
    this.title = this.title + ' của ' + this.objectClass;
    this.checkTitleArea();
  }

  checkTitleArea() {
    if (this.typeLocation == 'district') {
      this.title =
        this.title + ' thuộc địa bàn tỉnh ' + GlobalVariables.provinceName;
      this.checkTitleTime();
    }
    if (this.typeLocation == 'ward') {
      if (this.location?.length == 1) {
        let Ward = this.location[0].wards;
        if (Ward?.length == 1) {
          this.title =
            this.title + ' thuộc ' + Ward[0].name + ' ' + this.location[0].name;
          this.checkTitleTime();
        } else {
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
      } else {
        if (time != null && time.includes('Năm')) {
          this.title = this.title + ' tất cả các năm.';
        }
        if (time != null && time.includes('Tháng')) {
          let index = time.indexOf('/');
          let length = time.length;
          let year = time.slice(index + 1, length);
          this.title = this.title + ' tất cả các tháng năm ' + year;
        }
        if (time != null && time.includes('Quý')) {
          let index = time.indexOf('/');
          let length = time.length;
          let year = time.slice(index + 1, length);
          this.title = this.title + ' tất cả các quý năm ' + year;
        }
      }
    }
  }

  checkDisOrWard(data) {
    if (data == null) return;
    if (data.length > 1) {
      this.typeLocation = 'district';
    }
    if (data.length == 1) {
      this.typeLocation = 'ward';
    }
  }

  //#endregion
}
