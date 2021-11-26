import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { dataCreateApi, dataexample, dataexample1, layer } from '../../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../../shared/services/report.service';
import { Location } from '@angular/common';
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

  formatdate = 'DD/MM/YYYY';
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  actionFormGroup: FormGroup;
  districtName: any;
  // wardName: any;
  wardNames: any;
  layer: layer[];
  data: dataCreateApi;
  years: any[] = [];
  ////date
  selected: any;

  dataStatistic:any=null;
  /////////////
  @ViewChild(ReportSaveModalComponent) saveReportModal;
  monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  quartersOfYear: DateTimeModel[] = [];
  listCriterion: [];
  selectionDataId: string = null;
  selectionDataSub: string = null;
  selectionCriterionId: string = null;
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
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @Output() onClose = new EventEmitter<object>();

  // validFrom: boolean = false;
  // validTo: boolean = false;
  validAll: boolean = false;
  validFrom = {
    require : false,
    format : false
  }
  validTo = {
    require : false,
    format : false
  }
  showZone: boolean = true;


  isHiddenEditorWidget: boolean = true;
  selectboxTitle: string = "search-widget-selectbox_title";
  // selectboxTitleCriterion: string = "statistic-select-criterion";

  constructor(
    private statistictService: ReportService,
    public activatedRoute: ActivatedRoute,
    public routerService: Router,
    private location: Location,
    public translate: TranslateService,
    public baseService: BasicService,
    public LayerListService: LayerListService,
    public toast: ToastrService,
    private authService: AuthService,

  ) {

  }



  ngOnInit(): void {
    this.showOrHiden = false;
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
    this.years = this.getyear();
    this.loadListLayer();
    this.loadListDistrict();
    this.dataStatistic = null;
    // this.statistictService.shreData('change');
    // this.statistictService.shreStatistic('');

  }
  
  ngDoCheck() {
    if ( moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = false;
    }

    if ( moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = false;
    }
    if (this.selectionFromDate != null && this.selectionFromDate != '') {
      this.validFrom.require = false;

    }
    if (this.selectionToDate != null && this.selectionToDate != '' ) {
      this.validTo.require = false;

    }
    if (this.selectionFromDate <= this.selectionToDate) {
      this.validAll = false;
    }
  }
  onModelChangeForm($event) {
    if ( !moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
  }
  onModelChangeTo($event) {
    if ( !moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
  }
  loadListLayer() {
    try {
      this.statistictService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layer = result.data;
          // console.log(this.layer)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadListDistrict() {
    try {
      this.statistictService.getListDistrict("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.districtName = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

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

  saveStatistic(e) {
    // debugger
    let name = e.trim();
    name = name.replace(/\s+/g, ' ')
    let data = {
      name: name,
      data: this.data
    }
    try {
      this.statistictService.saveReportCtrol(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          this.toast.success(result.message);
          this.saveReportModal.close();

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  statistic() {
    if (this.statisticByTimeId == 'Date2Date') {
      if (!moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return
      }
      if (!moment(this.selectionToDate, 'YYYY-MM-DD',true).isValid()) {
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
    this.checkArea();
    this.checkCriterion();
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
      criteriaCode: this.selectionCriterionId
    }

    this.callApi(data);

    // this.test(this.data);
    // console.log(this.data)
  }
  // test(data) {
  //   var a = this.statistictService.checkDataCallApiRecord(data);
  //   this.statistictService.getDataTable(this.data.objClassCode,"code","asc","", a).subscribe(res=>{console.log(res)})
  // }
  callApi(data) {
    try {
      this.statistictService.createReportCtrol(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = data;
          // console.log(result)
          // this.dataStatistic = result.data;
          this.dataStatistic = {
            dataStatistic: result.data,
            dataAPI: data
          }
          // this.statistictService.shreData(result);
          this.toast.success(result.message);
          this.showOrHiden = true;
          // this.statistictService.shreStatistic(this.data);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);

        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
  // checkTime() {

  //   if (this.selectionYear == null && this.selectionQuarter == null && this.selectionMonth == null && this.selectionFromDate == null && this.selectionToDate == null) {
  //     this.timeSatistic = null;
  //   }
  //   else {
  //     if (this.selectionYear != null) {
  //       // this.selectionYear = parseFloat(this.selectionYear);
  //     }
  //     if (this.selectionMonth != null) {
  //       // this.selectionMonth = parseFloat(this.selectionMonth);
  //     }
  //     this.timeSatistic = {
  //       year: this.selectionYear,
  //       quarter: this.selectionQuarter,
  //       month: this.selectionMonth,
  //       timeStart: this.selectionFromDate,
  //       timeEnd: this.selectionToDate
  //     }
  //   }
  // }
  checkArea() {
    if (this.selectionWard == null && this.selectionDistrict != 'all' && this.selectionDistrict != null) {
      this.selectionWards = 'all';
    }
    else this.selectionWards = this.selectionWard;
    // if (this.selectionWard == null && this.selectionDistrict == null) {
    //   this.areaSatistic = null;
    // }
    // else this.areaSatistic = {
    //   districtCode: this.selectionDistrict,
    //   wardCode: this.selectionWard
    // }
  }
  checkCriterion() {
    if (this.selectionCriterionId == null) {
      this.critrrionSatistic = null;
    }
    else {
      this.critrrionSatistic = {
        fieldCode: this.selectionCriterionId,
        fieldValue: null
      }
    }
  }
  ////////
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
    if (this.selectionDataId == 'FairsEventsTradePromoDomestic'|| this.selectionDataId == 'FairsEventsTradePromoForeign'|| this.selectionDataId == 'EnterprisesDPI') {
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
    this.selectionCriterionId = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.data=null;
    // this.statistictService.shreData('change');
    this.dataStatistic = null;
    this.showOrHiden = false;
    this.dataStatistic=null;
    if(this.selectionDataSub== ''){ 
      this.selectionDataSub = null;
      this.getListCriterion(this.selectionDataId,"");
      return
    }
    if(this.selectionDataSub != ''){
      this.getListCriterion(this.selectionDataId, this.selectionDataSub);

    }
  }

  getListCriterion(code,subCode) {
    try {
      this.statistictService.getListCriterion(code,subCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterion = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }

  }
  onChangeCriterion($event) {
    this.selectionCriterionId = $event.target.value;
    if (this.selectionCriterionId == 'null') { this.selectionCriterionId = null }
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
      try {
        this.statistictService.getListWardOfDistrictCode(this.selectionDistrict).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.wardNames = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
        if(error.statusText && error.statusText =="Unknown Error"){
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);
        
      })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }


  onChangeWard(event) {
    this.selectionWard = event.target.value;
    console.log(this.selectionWard)
    if (this.selectionWard == 'null') {
      this.selectionWard = null;
    }
  }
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
    // if (this.selectionDataId == "") {
    //   return true
    // }
    if (this.selectionDataId != '' && this.selectionCriterionId != null) {
      return false
    }
    else if (this.selectionDataId != '' && this.selectionDistrict != null) {
      return false
    }

    else {
      switch (this.statisticByTimeId) {
        case "Date2Date":
          if (this.selectionFromDate && this.selectionToDate) return false;
          else return true;
        case "Month":
          // if(this.selectionYear == null) return true
          if (this.selectionYear) return false;
          else return true;
        case "Quarter":
          if (this.selectionYear) return false;
          // if(this.selectionYear == null) return true
          else return true;
        case "Year":
          return false;

        default:
          return true;
      }
    }

    return false;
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
    this.selectionCriterionId = null;
    this._selectbox.refresh();
    this.selectionDataId = null;
    this.dataStatistic = null;
    // this.statistictService.shreData('change');
    // this.statistictService.shreStatistic('');
    this.dataStatistic = null;
  }

}
