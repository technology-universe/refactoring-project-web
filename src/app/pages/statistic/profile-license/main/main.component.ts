import { Component, Injectable, OnInit, ViewChild } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, DateTimeModel } from '@shared/models/global.model';
import {
  NgbDateParserFormatter,
  NgbDateStruct,
} from '@ng-bootstrap/ng-bootstrap';
import * as _moment from 'moment';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ReportService } from '../../shared/services/report.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import {
  statisticPBCert,
  statisticPBDoc,
} from '../../shared/sharemodles/models';
import { TranslateService } from '@ngx-translate/core';
import { ProfileLicenseType } from '@app/shared/enums/profile-license.enum';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { isBNH } from '@app/core/lib/check-province-code';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import { MainService } from '@app/core/services/main/main.service';
import { getUserFeature } from '@app/core/utils/user-params.util';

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

      let dateObj: NgbDateStruct = {
        day: <any>null,
        month: <any>null,
        year: <any>null,
      };
      const dateLabels = Object.keys(dateObj);

      dateParts.forEach((datePart, idx) => {
        dateObj[dateLabels[idx]] = parseInt(datePart, 10) || <any>null;
      });
      return dateObj;
    }
    return null;
  }

  format(date: NgbDateStruct | null): string {
    return date
      ? `${padNumber(date.day)}/${padNumber(date.month)}/${padNumber(
          date.year
        )}`
      : '';
  }
}

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @ViewChild('searchWidgetAttributesIdprocedure')
  _selectboxProcedure: SelectboxWSearchComponent;
  @ViewChild('searchWidgetAttributesIddepartment')
  _selectboxDepartment: SelectboxWSearchComponent;
  @ViewChild('searchWidgetAttributesIdtypeObjCert')
  _selectboxTypeObjCert: SelectboxWSearchComponent;

  //#endregion

  //#region Constant

  readonly SELECTBOX_TITLE: string = 'search-widget-selectbox_title-department';
  readonly SELECTBOX_TITLE_PROCEDURE: string = 'statistic-select-procedure';
  readonly SELECTBOX_TITLE_TYPE_OBJ_CERT: string =
    'statistic-select-type-object-certificate';

  readonly isBNH = isBNH;

  //#endregion

  //#region Variable

  readonly TYPE = ProfileLicenseType;

  destroy$: Subject<void> = new Subject();
  monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  quartersOfYear: DateTimeModel[] = [];
  years: any[] = [];
  department: any[] = [];
  typeLicense: ProfileLicenseType;
  title: string;

  sources: any[] = [];
  procedure: any[] = [];
  selectedSource: any = null;
  selectedSourceId: string = null;
  selectionCriterionId: string = null;
  selectionCriterionActTypeId: string = null;
  statisticByTimeId: string = null;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  selectionMonth: number = null;
  selectionQuarter: number = null;
  selectionYear: number = null;
  selectionProcedureId: string = null;
  selectionProcedureCode: string = null;
  selectionDepartmant: string = null;
  selectionTyprOrStituation: string = 'type';
  selectionDepartmantName: string = null;
  selectObjClassCode: string = null;
  selectObjClassSubCode: string = null;

  listCriterion = [];
  listCriterionActType = [];

  data: any;
  typeObjCert = [];
  showOrHiden: boolean;
  validAll: boolean = false;
  validFrom = {
    require: false,
    format: false,
  };
  validTo = {
    require: false,
    format: false,
  };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  userFeature = getUserFeature();

  //#endregion

  //#region Constructor

  constructor(
    public baseService: BasicService,
    public statistictService: ReportService,
    public mainService: MainService,
    public permissionService: PermissionService,
    public toast: ToastrService,
    private authService: AuthService,
    public translate: TranslateService,
    private _activatedRoute: ActivatedRoute
  ) {
    this.loadSources();
    this._activatedRoute.data
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.typeLicense = data.type;
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    // if (this.isActiveForVTU()) {
    //   this.typeLicense = ProfileLicenseType.GP;
    //   this.getProfileLicense(this.typeLicense);
    // }
    this.getProfileLicense(this.typeLicense);

    this.showOrHiden = false;
    this.years = this.getyear();
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
    this.getListDepartment();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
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

  loadSources() {
    this.mainService
      .getSortedListObjTypesByObjClass('PBDocumentSource', 'name', 'asc')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          this.sources = result.code === 0 ? result.data : [];
          if (result.code !== 0) {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  getProcedure(code) {
    this.statistictService.getListProcedure('code', 'asc', '', code).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: '--- Chọn thủ tục ---',
            code: null,
          };
          let dataAll = {
            name: 'Tất cả thủ tục',
            code: 'all',
          };
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.procedure = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getListDepartment() {
    let extendUrl = '&show=1';
    this.statistictService
      .getListDepartment('code', 'asc', '', extendUrl)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let newArr = result.data;
            let dataNull = {
              name: '--- Chọn phòng ban ---',
              code: null,
            };
            let dataAll = {
              name: 'Tất cả phòng ban',
              code: 'all',
            };
            newArr.unshift(dataAll);
            newArr.unshift(dataNull);
            this.department = newArr;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  getAPICert(data) {
    this.statistictService.createStatisticPB(data).subscribe(
      async (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.title =
          //   'Thống kê số lượng ' +
          //   result.data.structure.criteria.name.toLowerCase();
          this.title = result.data.title;
          // this.generateTitle();
          this.data = {
            title: this.title,
            cri: result.data.structure.criteria.values,
            static: data,
            type: ProfileLicenseType.GP,
            data: result.data,
          };
          this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getAPIDoc(data) {
    this.statistictService.createStatisticPBDoc(data).subscribe(
      async (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // this.title =
          //   'Thống kê số lượng ' +
          //   result.data.structure.criteria.name.toLowerCase();
          this.title = result.data.title;
          // this.generateTitle();
          this.data = {
            title: this.title,
            cri: result.data.structure.criteria.values,
            static: data,
            type: ProfileLicenseType.HS,
            data: result.data,
          };

          this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getTypeObjCert(code) {
    this.statistictService.getListTypeObjCert(code).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: '--- Chọn đối tượng cấp phép ---',
            code: null,
          };
          let dataAll = {
            name: 'Tất cả đối tượng cấp phép',
            code: 'all',
          };
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.typeObjCert = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getObjClassByAdmstrProcedId(id: string) {
    this.permissionService.OC_getByAdmstrProcedId(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: '--- Chọn đối tượng cấp phép ---',
            code: null,
          };
          let dataAll = {
            name: 'Tất cả đối tượng cấp phép',
            code: 'all',
          };
          newArr.unshift(dataAll);
          newArr.unshift(dataNull);
          this.typeObjCert = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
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
    if (selectionMonth == 'null') {
      this.selectionMonth = 0;
    } else {
      this.selectionMonth = selectionMonth;
    }
  }

  onChangeYear($event) {
    let selectYear = $event.target.value;
    if (selectYear == 'null') {
      this.selectionYear = 0;
    } else {
      this.selectionYear = $event.target.value;
    }
  }

  onChangeQuarter($event) {
    let selectQuarter = $event.target.value;
    switch (selectQuarter) {
      case '1stQuarter':
        return (this.selectionQuarter = 1);
      case '2ndQuarter':
        return (this.selectionQuarter = 2);
      case '3rdQuarter':
        return (this.selectionQuarter = 3);
      case '4thQuater':
        return (this.selectionQuarter = 4);
      case 'null':
        return (this.selectionQuarter = 0);
    }
  }

  onChangeProcedure(e) {
    this.selectionProcedureId = e.data.id ?? e.data.code;
    this.selectionProcedureCode = e.data.code;

    if (this.isBNH) {
      this.getObjClassByAdmstrProcedId(this.selectionProcedureId);
    }
  }

  openSaveStatisticModal() {}

  viewListSavingStatistic() {}

  onChangeDepartment($event) {
    this.selectionDepartmant = $event.data.code;
    this.selectionDepartmantName = $event.data.name;
    if (this._selectboxProcedure != undefined) {
      this._selectboxProcedure.refresh();
      this.selectionProcedureId = null;
      this.selectionProcedureCode = null;
    }
    if (this._selectboxTypeObjCert != undefined) {
      this._selectboxTypeObjCert.refresh();
      this.selectObjClassCode = null;
      this.selectObjClassSubCode = null;
    }

    if (this.isBNH) {
      this.getProcedure($event.data.code ?? '');
      return;
    }
    if (this.typeLicense == ProfileLicenseType.GP) {
      this.getTypeObjCert($event.data.code ?? '');
      return;
    }
    if (this.typeLicense == ProfileLicenseType.HS) {
      this.getProcedure($event.data.code ?? '');
    }
  }

  handleSourceChange($event) {
    this.selectedSource = this.sources.find((s) => s.id === $event);
  }

  onChangeCriterion(e) {
    this.selectionCriterionId = e.target.value;
    if (this.selectionCriterionId == 'null') this.selectionCriterionId = null;
    if (this.selectionCriterionId == 'ActType') this.getListCriterionActType();
  }

  onChangeProfileLicense($event) {
    this.typeLicense = $event.target.value;
    this.getProfileLicense(this.typeLicense);
  }

  changeTypeOrStituation(e) {
    this.selectionTyprOrStituation = e.target.value;
  }

  onChangeTypeObjCert(event) {
    this.selectObjClassCode = event.data.code;
    this.selectObjClassSubCode = event.data.subCode;
    if (this.selectObjClassSubCode == '') this.selectObjClassSubCode = null;
  }

  //#endregion

  //#region Method

  getListCriterionActType() {
    this.mainService.getListActType().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterionActType = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getProfileLicense(typeLicense) {
    if (typeLicense == ProfileLicenseType.GP) {
      this.statistictService.getListCriterion('PBCertificate').subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listCriterion = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    }

    if (typeLicense == ProfileLicenseType.HS) {
      this.statistictService.getListResult().subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listCriterion = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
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
    this._selectboxDepartment?.refresh();
    if (this._selectboxProcedure != undefined) {
      this._selectboxProcedure.refresh();
    }
    if (this._selectboxTypeObjCert != undefined) {
      this._selectboxTypeObjCert.refresh();
    }

    this.selectionDepartmant = null;
    this.data = null;
    this.selectionProcedureId = null;
    this.selectionProcedureCode = null;
    this.selectObjClassCode = null;
    this.selectObjClassSubCode = null;
  }

  getyear() {
    let startYear = 2000;
    var currentYear = new Date().getFullYear();
    var years = [];
    for (var i = startYear; i <= currentYear; i++) {
      years.push(i);
    }
    years.sort(function (a, b) {
      return b - a;
    });
    return years;
  }

  isDisabledProcedure() {
    if (this.selectionDepartmant != null) {
      return false;
    }
    return true;
  }

  isDisabledTime() {
    // if (this.typeLicense == 'null') {
    //   return true;
    // }
    return false;
  }

  resetStatistic() {
    this.showOrHiden = false;
    this.selectedSource = null;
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
    if (this._selectboxProcedure != undefined) {
      this._selectboxProcedure.refresh();
    }
    if (this._selectboxTypeObjCert != undefined) {
      this._selectboxTypeObjCert.refresh();
    }

    // if (!this.isActiveForVTU()) this.typeLicense = 'null';
    this.selectionDepartmant = null;
    this.data = null;
    this.selectionProcedureId = null;
    this.selectionProcedureCode = null;
    this.selectObjClassCode = null;
    this.selectObjClassSubCode = null;
  }

  statistic() {
    if (this.statisticByTimeId == 'Date2Date') {
      if (!moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return;
      }
      if (!moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
        this.validTo.format = true;
        return;
      }
      if (this.selectionFromDate == null || this.selectionFromDate == '') {
        this.validFrom.require = true;
        return;
      }
      if (this.selectionToDate == null || this.selectionToDate == '') {
        this.validTo.require = true;
        return;
      }
      if (this.selectionFromDate > this.selectionToDate) {
        this.validAll = true;
        return;
      }
    }
    this.checkTime();

    if (this.typeLicense == ProfileLicenseType.GP) {
      let data: statisticPBCert = {
        sourceCode: this.selectedSource,
        timeType: this.statisticByTimeId,
        year: this.selectionYear,
        quarter: this.selectionQuarter,
        month: this.selectionMonth,
        fromDate: this.selectionFromDate,
        toDate: this.selectionToDate,
        departmentCode: this.selectionDepartmant,
        criteriaCode: this.selectionCriterionId,
        objClassCode: this.selectObjClassCode,
        objClassSubCode: this.selectObjClassSubCode,
      };

      if (isBNH) {
        data['criteriaValue'] =
          this.selectionCriterionActTypeId === 'null'
            ? undefined
            : this.selectionCriterionActTypeId;
        data.admstrProcedId = this.selectionProcedureId;
      }

      this.getAPICert(data);
      return;
    }

    if (this.typeLicense == ProfileLicenseType.HS) {
      let data: statisticPBDoc = {
        sourceCode: this.selectedSource,
        timeType: this.statisticByTimeId,
        year: this.selectionYear,
        quarter: this.selectionQuarter,
        month: this.selectionMonth,
        fromDate: this.selectionFromDate,
        toDate: this.selectionToDate,
        departmentCode: this.selectionDepartmant,
        criteriaCode: 'status',
        admstrProcedCode: this.selectionProcedureCode,
        resultCode: this.selectionCriterionId,
      };

      this.getAPIDoc(data);
      return;
    }
  }

  // generateTitle() {
  //   if (this.typeLicense == ProfileLicenseType.HS) {
  //     this.title = this.title + ' hồ sơ';
  //   }
  //   if (this.typeLicense == ProfileLicenseType.GP) {
  //     this.title = this.title + ' giấy phép';
  //   }
  //   if (
  //     this.selectionDepartmantName != null &&
  //     this.selectionDepartmantName != '--- Chọn phòng ban ---'
  //   ) {
  //     this.title =
  //       this.title + ' thuộc ' + this.selectionDepartmantName.toLowerCase();
  //     this.checkTitleTime();
  //   } else {
  //     this.checkTitleTime();
  //   }
  // }

  // checkTitleTime() {
  //   if (this.statisticByTimeId == 'Date2Date') {
  //     let fromdate = this.FormatDateToDDMMYYY(this.selectionFromDate);
  //     let todate = this.FormatDateToDDMMYYY(this.selectionToDate);
  //     if (this.selectionFromDate == this.selectionToDate) {
  //       this.title = this.title + ' ngày ' + fromdate;
  //       return;
  //     } else {
  //       this.title =
  //         this.title + ' từ ngày ' + fromdate + ' tới ngày ' + todate;
  //       return;
  //     }
  //   }
  //   if (this.statisticByTimeId == 'Month') {
  //     if (this.selectionMonth == 0) {
  //       this.title = this.title + ' năm ' + this.selectionYear;
  //       return;
  //     } else {
  //       this.title =
  //         this.title +
  //         ' tháng ' +
  //         this.selectionMonth +
  //         ' năm ' +
  //         this.selectionYear;
  //       return;
  //     }
  //   }
  //   if (this.statisticByTimeId == 'Quarter') {
  //     if (this.selectionQuarter == 0) {
  //       this.title = this.title + ' năm ' + this.selectionYear;
  //       return;
  //     } else {
  //       this.title =
  //         this.title +
  //         ' quý ' +
  //         this.selectionQuarter +
  //         ' năm ' +
  //         this.selectionYear;
  //       return;
  //     }
  //   }
  //   if (this.statisticByTimeId == 'Year') {
  //     if (this.selectionYear == 0) {
  //       this.title = this.title + ' tất cả các năm';
  //       return;
  //     } else {
  //       this.title = this.title + ' năm ' + this.selectionYear;
  //       return;
  //     }
  //   }
  // }

  FormatDateToDDMMYYY(date) {
    let newDate = '';
    let spliTime = date.split(' ');

    let arr = spliTime[0].split('-');
    newDate = `${arr[2]}/${arr[1]}/${arr[0]}`;
    return newDate;
  }

  checkTime() {
    if (this.statisticByTimeId == 'null') {
      this.statisticByTimeId = null;
    }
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
    // if (this.typeLicense == 'null') {
    //   return true;
    // }
    if (
      this.typeLicense == ProfileLicenseType.GP &&
      this.selectionCriterionId == null
    ) {
      return true;
    }
    return false;
  }

  isDisabledDepartment() {
    // if (this.typeLicense == 'null') {
    //   return true;
    // }
    return false;
  }

  isDisabledTypeObjCert() {
    return this.isDisabledProcedure();
  }

  isActiveForVTU() {
    return this.baseService.isActiveForVTU();
  }

  //#endregion
}
