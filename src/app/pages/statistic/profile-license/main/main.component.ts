import { Component, Injectable, OnInit, ViewChild } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, DateTimeModel } from '@shared/models/global.model';
import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import * as _moment from 'moment';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ReportService } from '../../shared/services/report.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { statisticPBCert, statisticPBDoc } from '../../shared/sharemodles/models';
import { TranslateService } from '@ngx-translate/core';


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
      // debugger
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
    return date ? `${padNumber(date.day)}/${padNumber(date.month)}/${padNumber(date.year)}` : '';
  }
}

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  quartersOfYear: DateTimeModel[] = [];
  years: any[] = [];
  department: any[] = [];
  typeLicense: string = 'null';
  title: string;

  procedure: any[] = [];
  selectionCriterionId: string = null;
  statisticByTimeId: string = null;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  selectionMonth: number = null;
  selectionQuarter: number = null;
  selectionYear: number = null;
  selectionProcedureId: string = null;
  selectionDepartmant: string = null;
  selectionTyprOrStituation: string = 'type';
  selectionDepartmantName: string = null;
  selectObjClassCode: string = null;
  selectObjClassSubCode: string = null;

  listCriterion = [];

  data: any;
  typeObjCert = [];
  showOrHiden: boolean;
  // valid
  validAll: boolean = false;
  validFrom = {
    require: false,
    format: false
  }
  validTo = {
    require: false,
    format: false
  }
  // scrol bar
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  selectboxTitle: string = "search-widget-selectbox_title-department";
  selectboxTitleProcedure: string = "statistic-select-procedure";
  selectboxTitleTypeObjCert: string = "statistic-select-type-object-certificate";

  // @ViewChild(SelectboxWSearchComponent) _selectbox;
  @ViewChild('searchWidgetAttributesIdprocedure') _selectboxProcedure: SelectboxWSearchComponent;
  @ViewChild('searchWidgetAttributesIddepartment') _selectboxDepartment: SelectboxWSearchComponent;
  @ViewChild('searchWidgetAttributesIdtypeObjCert') _selectboxTypeObjCert: SelectboxWSearchComponent;



  constructor(
    public baseService: BasicService,
    public statistictService: ReportService,
    public toast: ToastrService,
    private authService: AuthService,
    public translate: TranslateService,
  ) { }

  ngOnInit(): void {
    this.showOrHiden = false;
    this.years = this.getyear();
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
    this.getListDepartment();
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
  getyear() {
    let startYear = 2000;
    var currentYear = new Date().getFullYear();
    var years = []
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) { return b - a });
    return years;
  }
  getProcedure(code) {
    try {
      this.statistictService.getListProcedure("code", "asc", "", code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn thủ tục ---",
            code: null
          }
          let dataAll = {
            name: "Tất cả thủ tục",
            code: "all"
          }
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.procedure = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onModelChangeForm($event) {
    // debugger
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
  }
  onModelChangeTo($event) {
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
  }
  onChangeRangeByTime($event) {
    this.statisticByTimeId = $event.target.value;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.selectionMonth = null;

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
  getListDepartment() {
    try {
      this.statistictService.getListDepartment().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn phòng ban ---",
            code: null
          }
          let dataAll = {
            name: "Tất cả phòng ban",
            code: "all"
          }
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.department = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  isDisabledProcedure() {
    if (this.selectionDepartmant != null) {
      return false
    }
    return true
  }
  isDisabledTime() {
    if (this.typeLicense == 'null') {
      return true
    }
    return false
  }
  resetStatistic() {
    this.showOrHiden = false;
    this.selectionCriterionId = null;
    this.statisticByTimeId = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this._selectboxDepartment.refresh();
    if (this._selectboxProcedure != undefined) { this._selectboxProcedure.refresh(); }
    if (this._selectboxTypeObjCert != undefined) { this._selectboxTypeObjCert.refresh(); }

    this.typeLicense = 'null';
    this.selectionDepartmant = null;
    this.data = null;
    this.selectionProcedureId = null;
    this.selectObjClassCode = null;
    this.selectObjClassSubCode = null;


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
    this.checkTime();

    // console.log(data)

    if (this.typeLicense == 'GP') {
      let data: statisticPBCert = {
        timeType: this.statisticByTimeId,
        year: this.selectionYear,
        quarter: this.selectionQuarter,
        month: this.selectionMonth,
        fromDate: this.selectionFromDate,
        toDate: this.selectionToDate,
        departmentCode: this.selectionDepartmant,
        criteriaCode: this.selectionCriterionId,
        objClassCode: this.selectObjClassCode,
        objClassSubCode: this.selectObjClassSubCode
      }
      // console.log(data);
      this.getAPICert(data);
      return
    }
    if (this.typeLicense == 'HS') {
      let data: statisticPBDoc = {
        timeType: this.statisticByTimeId,
        year: this.selectionYear,
        quarter: this.selectionQuarter,
        month: this.selectionMonth,
        fromDate: this.selectionFromDate,
        toDate: this.selectionToDate,
        departmentCode: this.selectionDepartmant,
        criteriaCode: "status",
        admstrProcedCode: this.selectionProcedureId
      }
      // console.log(data);

      this.getAPIDoc(data);
      return
    }
  }
  getAPICert(data) {
    try {
      this.statistictService.createStatisticPB(data).subscribe(async rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.data = result.data;
          this.title = 'Thống kê số lượng ' + result.data.structure.criteria.name.toLowerCase();
          // this.data.cri = result.data.structure.criteria.values;
          // this.data.static = data;
          // this.data.type = "GP";
          let a = await this.generateTitle();
          this.data = {
            title: this.title,
            cri: result.data.structure.criteria.values,
            static: data,
            type: "GP",
            data: result.data
          }
          // this.data.title = this.title
          // console.log(result)
          this.toast.success(result.message);

        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  generateTitle() {
    if (this.typeLicense == 'HS') {
      this.title = this.title + ' hồ sơ';
    }
    if (this.typeLicense == 'GP') {
      this.title = this.title + ' giấy phép';
    }
    if (this.selectionDepartmantName != null && this.selectionDepartmantName != '--- Chọn phòng ban ---') {
      this.title = this.title + ' thuộc ' + this.selectionDepartmantName.toLowerCase();
      this.checkTitleTime();
    }
    else { this.checkTitleTime(); }
  }
  checkTitleTime() {
    if (this.statisticByTimeId == 'Date2Date') {
      let fromdate = this.FormatDateToDDMMYYY(this.selectionFromDate);
      let todate = this.FormatDateToDDMMYYY(this.selectionToDate);
      if (this.selectionFromDate == this.selectionToDate) {
        this.title = this.title + ' ngày ' + fromdate;
        return
      }
      else {
        this.title = this.title + ' từ ngày ' + fromdate + ' tới ngày ' + todate;
        return
      }
    }
    if (this.statisticByTimeId == 'Month') {
      if (this.selectionMonth == 0) {
        this.title = this.title + ' năm ' + this.selectionYear;
        return
      }
      else {
        this.title = this.title + ' tháng ' + this.selectionMonth + ' năm ' + this.selectionYear;
        return
      }
    }
    if (this.statisticByTimeId == 'Quarter') {
      if (this.selectionQuarter == 0) {
        this.title = this.title + ' năm ' + this.selectionYear;
        return
      }
      else {
        this.title = this.title + ' quý ' + this.selectionQuarter + ' năm ' + this.selectionYear;
        return
      }
    }
    if (this.statisticByTimeId == 'Year') {
      if (this.selectionYear == 0) {
        this.title = this.title + ' tất cả các năm';
        return
      }
      else {
        this.title = this.title + ' năm ' + this.selectionYear;
        return
      }
    }

  }
  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}/${arr[1]}/${arr[0]}`;
    return newDate
  }
  getAPIDoc(data) {
    // console.log(data)
    try {
      this.statistictService.createStatisticPBDoc(data).subscribe(async rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          // this.data = result.data;
          // this.data.type = "HS";
          this.title = 'Thống kê số lượng ' + result.data.structure.criteria.name.toLowerCase();
          // this.data.cri = result.data.structure.criteria.values;
          // this.data.static = data;
          let a = await this.generateTitle();
          this.data = {
            title: this.title,
            cri: result.data.structure.criteria.values,
            static: data,
            type: "HS",
            data: result.data
          }
          // this.data.title = this.title
          // let url = this.statistictService.checkDataCallApiRecordPBDoc(data, result.data.structure.criteria.values);

          // console.log(result);
          this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  checkTime() {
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
  isDisabledStatisticBtn() {
    if (this.typeLicense == 'null') {
      return true
    }
    if (this.typeLicense == 'GP' && this.selectionCriterionId == null) {
      return true
    }
    return false;

  }
  onChangeCriterion(e) {
    // debugger
    this.selectionCriterionId = e.target.value;
    // console.log(this.selectionCriterionId)
    if (this.selectionCriterionId == 'null') this.selectionCriterionId = null;
  }
  onChangeProcedure(e) {
    // console.log(e.data.code)
    this.selectionProcedureId = e.data.code;
  }
  openSaveStatisticModal() {

  }
  viewListSavingStatistic() {

  }
  onChangeDepartment($event) {
    this.selectionDepartmant = $event.data.code;
    this.selectionDepartmantName = $event.data.name;
    if (this._selectboxProcedure != undefined) { this._selectboxProcedure.refresh(); this.selectionProcedureId = null }
    if (this._selectboxTypeObjCert != undefined) {
      this._selectboxTypeObjCert.refresh(); 
      this.selectObjClassCode = null;
      this.selectObjClassSubCode = null;
    }

    if (this.typeLicense == 'GP') {
      this.getTypeObjCert($event.data.code);
    }
    if (this.typeLicense == 'HS') {
      this.getProcedure($event.data.code);

    }


    // console.log($event.target.value)
  }
  getTypeObjCert(code) {
    try {
      this.statistictService.getListTypeObjCert(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // debugger
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn đối tượng cấp phép ---",
            code: null
          }
          let dataAll = {
            name: "Tất cả đối tượng cấp phép",
            code: "all"
          }
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.typeObjCert = newArr;

          // console.log(this.typeObjCert)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  isDisabledDepartment() {
    if (this.typeLicense == 'null') {
      return true
    }
    return false;
  }
  onChangeProfileLicense($event) {
    // console.log($event.target.value)
    this.typeLicense = $event.target.value;
    if (this.typeLicense == 'GP') {
      try {
        this.statistictService.getListCriterion("PBCertificate").subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // debugger
            this.listCriterion = result.data;
            // console.log(this.listCriterion)
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if (error.statusText && error.statusText == "Unknown Error") {
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);

        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
    this.showOrHiden = false;
    this.selectionCriterionId = null;
    this.statisticByTimeId = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this._selectboxDepartment.refresh();
    if (this._selectboxProcedure != undefined) { this._selectboxProcedure.refresh(); }
    if (this._selectboxTypeObjCert != undefined) { this._selectboxTypeObjCert.refresh(); }

    this.selectionDepartmant = null;
    this.data = null;
    this.selectionProcedureId = null;
    this.selectObjClassCode = null;
    this.selectObjClassSubCode = null;
  }
  changeTypeOrStituation(e) {
    this.selectionTyprOrStituation = e.target.value;
    // console.log(this.selectionTyprOrStituation);
  }
  isDisabledTypeObjCert() {
    if (this.selectionDepartmant != null) {
      return false
    }
    return true;
  }
  onChangeTypeObjCert(event) {
    this.selectObjClassCode = event.data.code;
    this.selectObjClassSubCode = event.data.subCode;
    if (this.selectObjClassSubCode == "") this.selectObjClassSubCode = null;

  }
}
