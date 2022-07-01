import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { dataCreateApi, layer } from '../../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../../shared/services/report.service';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ApiReturnModel, DateTimeModel } from '@shared/models/global.model';
import { ReportSaveModalComponent } from '../report-save-modal/report-save-modal.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';

import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { Injectable } from '@angular/core';

const moment = _moment;
function padNumber(value: number | null) {
  if (!isNaN(value) && value !== null) {
    return `${value}`.slice(-4);
  } else {
    return '';
  }
}

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
  parse(value: string): NgbDateStruct | null {
    if (value) {
      const dateParts = value.trim().split('-');

      let dateObj: NgbDateStruct = { day: <any>null, month: <any>null, year: <any>null }
      const dateLabels = Object.keys(dateObj);

      dateParts.forEach((datePart, idx) => {
        dateObj[dateLabels[idx]] = parseInt(datePart, 10) || <any>null;
      });
      return dateObj;
    }
    return null;
  }

  format(date: NgbDateStruct | null): string {
    return date ?
      `${padNumber(date.day)}/${padNumber(date.month)}/${padNumber(date.year)}` :
      '';
  }
}


@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @Output() onClose = new EventEmitter<object>();
  @ViewChild(ReportSaveModalComponent) saveReportModal;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @ViewChild('statisticInspectionLayer') _selectboxLayer: SelectboxWSearchComponent;

  //#endregion

  //#region Constant

  readonly SELECTBOX_TITLE: string = "search-widget-selectbox_title";

  //#endregion

  //#region Variable

  formatdate = 'DD/MM/YYYY';
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  actionFormGroup: FormGroup;
  districtName: any;

  wardNames: any;
  layer: layer[];
  data: dataCreateApi;
  years: any[] = [];
  inspectionTypeList: any[] = [
    {
      code: 0,
      name: "Tất cả"
    },
    {
      code: 1,
      name: "Chưa thanh tra"
    },
    {
      code: 2,
      name: "Đã thanh tra"
    }
  ];

  selectionStatisticCode: number = 1;
  statisticTypeList: any[] = [
    {
      code: 1,
      name: "Theo doanh nghiệp"
    },
    {
      code: 2,
      name: "Số lần thanh tra"
    }
  ];

  selected: any;
  selectboxTitle: string = "search-widget-selectbox_title";
  dataStatistic: any = null;
  monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  quartersOfYear: DateTimeModel[] = [];
  listCriterion: [];
  selectionDataId: string = null;
  selectionDataSub: string = null;
  // selectionCriterionId: string = null;
  selectionInspectionCode: number = 0;
  statisticByTimeId: string = null;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  selectionMonth: number = null;
  selectionQuarter: number = null;
  selectionYear: number = null;
  selectionDistrict: string = null;
  selectionWard: string = null;
  selectionWards: string = null;

  serkey: string = "";
  timeSatistic: any;
  areaSatistic: any;
  critrrionSatistic: any;
  showOrHiden: boolean;

  validAll: boolean = false;
  validFrom = {
    require: false,
    format: false
  }
  validTo = {
    require: false,
    format: false
  }
  showZone: boolean = true;

  isHiddenEditorWidget: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private statistictService: ReportService,
    public activatedRoute: ActivatedRoute,
    public routerService: Router,
    public translate: TranslateService,
    public baseService: BasicService,
    public layerListService: LayerListService,
    public toast: ToastrService,
    private authService: AuthService,
  ) { }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.showOrHiden = false;
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
    this.years = this.getyear();
    this.loadListLayer();
    this.loadListDistrict();
    this.dataStatistic = null;
  }

  ngDoCheck() {
    if (moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = false;
    }

    if (moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = false;
    }
    if (this.selectionFromDate != null && this.selectionFromDate != '') {
      this.validFrom.require = false;

    }
    if (this.selectionToDate != null && this.selectionToDate != '') {
      this.validTo.require = false;

    }
    if (this.selectionFromDate <= this.selectionToDate) {
      this.validAll = false;
    }
  }

  //#endregion

  //#region Data

  loadListLayer() {
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layer = result.data;
        this.layer.unshift({
          code: "all",
          name: "Tất cả",
          nameEn: "all"
        });
        this._selectboxLayer.selectedRow(this.layer[0]);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadListDistrict() {
    this.statistictService.getListDistrict("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.districtName = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  callApi(data) {
    this.statistictService.createReportInspection(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.data = data;
        
        // transform data before passing to component
        for (let item of result.data.statistic) {
          if (item.code.startsWith("_")) {
            item.code = item.code.split('_')[1]; // Tham chiếu thay đổi giá trị code
          } 
        }
        if (this.selectionInspectionCode === 1) { // lọc 1:Chưa thanh tra
          let getConditionFilter = (item) => parseInt(item.code) !== 2;
          result.data.statistic = result.data.statistic.filter(getConditionFilter)
          result.data.structure.inspectionTypeObj.values = result.data.structure.inspectionTypeObj.values.filter(getConditionFilter)
        }
        if (this.selectionInspectionCode === 2) { // lọc 2:Đã thanh tra 
          let getConditionFilter = (item) => parseInt(item.code) !== 1;
          result.data.statistic = result.data.statistic.filter(getConditionFilter)
          result.data.structure.inspectionTypeObj.values = result.data.structure.inspectionTypeObj.values.filter(getConditionFilter)
        }
        console.log("result.data", result.data);

        this.dataStatistic = {
          dataStatistic: result.data,
          dataAPI: data
        }
        this.toast.success(this.translate.instant("statistic_success"));
        this.showOrHiden = true;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);

      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getListCriterion(code, subCode) {
    let urlExtend = `&level=1`;
    this.statistictService.getListCriterion(code, subCode, urlExtend).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listCriterion = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#endregion

  //#region Event

  onModelChangeForm($event) {
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
  }

  onModelChangeTo($event) {
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
  }

  saveStatistic(e) {
    let name = e.trim();
    name = name.replace(/\s+/g, ' ')
    let data = {
      name: name,
      data: this.data
    }
    this.statistictService.saveReportCtrol(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {

        this.toast.success(this.translate.instant("statistic_save_report_success"));
        this.saveReportModal.close();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onChangeRangeByTime($event) {
    this.statisticByTimeId = $event.target.value;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
  }

  onSelectLayer($event) {
    this.selectionDataId = $event.data.code;
    this.selectionDataSub = $event.data.subCode;
    this.showZone = true;
    if (this.selectionDataId == 'FairsEventsTradePromoDomestic' || this.selectionDataId == 'FairsEventsTradePromoForeign' || this.selectionDataId == 'EnterprisesDPI') {
      this.showZone = false;
    }

    this.statisticByTimeId = null;
    this.selectionDistrict = null;
    this.selectionWard = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    // this.selectionCriterionId = null;
    this.selectionInspectionCode = 0;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.data = null;
    this.dataStatistic = null;
    this.showOrHiden = false;
    if (this.selectionDataSub == '') {
      this.selectionDataSub = null;
      this.getListCriterion(this.selectionDataId, "");
      return
    }
    if (this.selectionDataSub != '') {
      this.getListCriterion(this.selectionDataId, this.selectionDataSub);
    }
  }

  // onChangeCriterion($event) {
  //   this.selectionCriterionId = $event.target.value;
  //   if (this.selectionCriterionId == 'null') { this.selectionCriterionId = null }
  // }
  
  onChangeStatisticType($event) {
    this.selectionStatisticCode = parseInt($event.target.value);
  }

  onChangeInspectionType($event) {
    this.selectionInspectionCode = parseInt($event.target.value);
  }

  onChangeMonth($event) {
    let selectionMonth = $event.target.value;
    if (selectionMonth == 'null') { this.selectionMonth = 0 }
    else { this.selectionMonth = selectionMonth }
  }

  onChangeYear($event) {
    let selectYear = $event.target.value;
    if (selectYear == 'null') { this.selectionYear = 0 }
    else { this.selectionYear = $event.target.value; }
  }

  onChangeQuarter($event) {
    let selectQuarter = $event.target.value;
    switch (selectQuarter) {
      case '1stQuarter': return this.selectionQuarter = 1;
      case '2ndQuarter': return this.selectionQuarter = 2;
      case '3rdQuarter': return this.selectionQuarter = 3;
      case '4thQuater': return this.selectionQuarter = 4;
      case 'null': return this.selectionQuarter = 0;
    }
  }

  onChangeDistrict(event) {
    this.selectionDistrict = event.target.value;
    this.selectionWard = null;
    this.wardNames = [];
    if (this.selectionDistrict == 'null') {
      this.selectionDistrict = null;
    }
    if (this.selectionDistrict != null && this.selectionDistrict != 'all') {
      this.statistictService.getListWardOfDistrictCode(this.selectionDistrict).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.wardNames = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  }

  onChangeWard(event) {
    this.selectionWard = event.target.value;
    if (this.selectionWard == 'null') {
      this.selectionWard = null;
    }
  }

  //#endregion

  //#region Method

  getyear() {
    let startYear = 1980;
    var currentYear = new Date().getFullYear();
    var years = []
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) { return b - a });
    return years;
  }

  openSaveStatisticModal() {
    this.saveReportModal.open();
  }

  viewListSavingStatistic() {
    this.routerService.navigate(['statistic/data/list']);
    this.resetStatistic();
  }

  statistic() {
    if (this.statisticByTimeId == 'Date2Date') {
      if (!moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return
      }
      if (!moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
        this.validTo.format = true;
        return
      }
      if (this.selectionFromDate == null || this.selectionFromDate == '') {
        this.validFrom.require = true;
        return
      }
      if (this.selectionToDate == null || this.selectionToDate == '') {
        this.validTo.require = true;
        return
      }
      if (this.selectionFromDate > this.selectionToDate) {
        this.validAll = true;
        return
      }
    }
    this.check();
    // this.checkArea();
    // this.checkCriterion();
    const data = {
      objClassCode: this.selectionDataId,
      objClassSubCode: this.selectionDataSub,
      timeType: this.statisticByTimeId,
      year: this.selectionYear,
      quarter: this.selectionQuarter,
      month: this.selectionMonth,
      fromDate: this.selectionFromDate,
      toDate: this.selectionToDate,
      districtCode: this.selectionDistrict,
      wardCode: this.selectionWards,
      inspectionType: this.selectionInspectionCode,
      statisticType: this.selectionStatisticCode
      // criteriaCode: this.selectionCriterionId
    }

    this.callApi(data);
  }

  check() {
    if (this.statisticByTimeId == 'null') { this.statisticByTimeId = null }
    if (this.statisticByTimeId == 'Year' && this.selectionYear == null) {
      this.selectionYear = 0;
    }
    if (this.statisticByTimeId == 'Quarter' && this.selectionQuarter == null) {
      this.selectionQuarter = 0;
    }
    if (this.statisticByTimeId == 'Month' && this.selectionMonth == null) {
      this.selectionMonth = 0;
    }
  }

  // checkArea() {
  //   if (this.selectionWard == null && this.selectionDistrict != 'all' && this.selectionDistrict != null) {
  //     this.selectionWards = 'all';
  //   }
  //   else this.selectionWards = this.selectionWard;
  // }

  // checkCriterion() {
  //   if (this.selectionCriterionId == null) {
  //     this.critrrionSatistic = null;
  //   }
  //   else {
  //     this.critrrionSatistic = {
  //       fieldCode: this.selectionCriterionId,
  //       fieldValue: null
  //     }
  //   }
  // }

  isDisabledTime() {
    if (this.selectionDataId != null) {
      return false
    }
    return true
  }

  isDisabledZone() {
    if (this.selectionDataId != null) {
      return false
    }
    return true
  }

  isDisabledStatisticBtn() {
    // if (this.selectionDataId != '' && this.selectionCriterionId != null) {
    //   return false
    // }
    // else if (this.selectionDataId != '' && this.selectionDistrict != null) {
    //   return false
    // }

    // else {
    //   switch (this.statisticByTimeId) {
    //     case "Date2Date":
    //       if (this.selectionFromDate && this.selectionToDate) return false;
    //       else return true;
    //     case "Month":
    //       if (this.selectionYear) return false;
    //       else return true;
    //     case "Quarter":
    //       if (this.selectionYear) return false;
    //       else return true;
    //     case "Year":
    //       return false;

    //     default:
    //       return true;
    //   }
    // }

    return !this.selectionDataId;
  }

  open() {
    this._selectbox.refresh();
    this.isHiddenEditorWidget = false;
  }

  resetStatistic() {
    this.showOrHiden = false;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.statisticByTimeId = null;
    this.selectionDistrict = null;
    this.selectionWard = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    // this.selectionCriterionId = null;
    this.selectionInspectionCode = 0;
    this._selectbox.refresh();
    this.selectionDataId = null;
    this.dataStatistic = null;
    this._selectboxLayer.selectedRow(this.layer[0]);
  }

  //#endregion
}
