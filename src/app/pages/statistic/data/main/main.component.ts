import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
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
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';


const moment = _moment;

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  formatdate = 'dd/MM/yyyy';
  scrollbarConfig: PerfectScrollbarConfigInterface = { };
  actionFormGroup: FormGroup;
  districtName: any;
  // wardName: any;
  wardNames: any;
  layer: layer[];
  data: dataCreateApi;
  years: any[] = [];

  /////////////
  @ViewChild(ReportSaveModalComponent) saveReportModal;

  monthsOfYear = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  quartersOfYear: DateTimeModel[] = [];
  listCriterion: [];
  selectionDataId: string = null;
  selectionCriterionId: string = null;
  statisticByTimeId: string = null;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  selectionMonth: number = null;
  selectionQuarter: number = null;
  selectionYear: number = null;
  selectionDistrict: string = null;
  selectionWard: string = null;
  serkey: string = "";
  timeSatistic: any;
  areaSatistic: any;
  critrrionSatistic: any;
  showOrHiden: boolean;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @Output() onClose = new EventEmitter<object>();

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

  ) {

  }



  ngOnInit(): void {
    this.showOrHiden = false;
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
    this.years = this.getyear();
    this.loadListLayer();
    this.loadListDistrict();
    // this.loadListWard();
  }
  // loadListWard() {
  //   try {
  //     this.statistictService.getListWard(this.selectionDistrict).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.wardNames = result.data;

  //         console.log(this.wardNames)
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  loadListLayer() {
    try {
      this.LayerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        // bug
        if (result.code == 0) {
          let data = {
            code: 'null',
            name:"--- Chọn lớp dữ liệu ---"
          }
          this.layer = result.data;
          this.layer.unshift(data);
          console.log(this.layer)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadListDistrict() {
    try {
      this.statistictService.getListDistrict("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        // bug
        if (result.code == 0) {
          this.districtName = result.data;
          console.log(this.districtName)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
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
    this.routerService.navigate(['statistic/data/list'])
  }

  saveStatistic(e) {
    console.log(e)

  }



  statistic() {
    this.check();
    this.checkArea();
    this.checkCriterion();
    this.data = {
      objClassCode: this.selectionDataId,
      objClassSubCode: null,
      timeType: this.statisticByTimeId,
      year: this.selectionYear,
      quarter: this.selectionQuarter,
      month: this.selectionMonth,
      fromDate: this.selectionFromDate,
      toDate: this.selectionToDate,
      districtCode: this.selectionDistrict,
      wardCode: this.selectionWard,
      criteriaCode: this.selectionCriterionId
    }
    console.log(this.data);
    this.statistictService.shreStatistic(this.data);
    this.callApi(this.data);
  }
  callApi(data) {
    // this.statistictService.shreData(dataexample1);

    try {
      this.statistictService.createReportCtrol(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.statistictService.shreData(result);
          this.toast.success(result.message);
          this.showOrHiden = true;

          // this.statistictService.shreData(dataexample);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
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
    if (this.selectionWard == null && this.selectionDistrict != null) {
      this.selectionWard = 'all';
    }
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

  }

  onSelectLayer($event) {
    this.selectionDataId = $event.data.code;
    console.log(this.selectionDataId)
    this.statistictService.shreData('change');
    this.showOrHiden = false
    this.getListCriterion(this.selectionDataId);
  }
  getListCriterion(e) {

    try {
      this.statistictService.getListCriterion(e).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterion = result.data;

          console.log(this.listCriterion)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }

  }
  onChangeCriterion($event) {
    // console.log($event);
    this.selectionCriterionId = $event.target.value;
    if (this.selectionCriterionId == 'null') { this.selectionCriterionId = null }
    console.log(this.selectionCriterionId)
  }

  onChangeMonth($event) {

    console.log($event.target.value);
    let selectionMonth = $event.target.value;
    if (selectionMonth == 'null') { this.selectionMonth = 0 }
    else { this.selectionMonth = selectionMonth }
  }

  onChangeYear($event) {
    let selectYear = $event.target.value;
    if (selectYear == 'null') { this.selectionYear = 0 }
    else { this.selectionYear = $event.target.value; }
    console.log(this.selectionYear);


  }

  onChangeQuarter($event) {
    let selectQuarter = $event.target.value;
    console.log(selectQuarter);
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
    if (this.selectionDistrict == '') {
      this.selectionDistrict = null;
    }
    console.log(this.selectionDistrict)
    if (this.selectionDistrict != null && this.selectionDistrict != 'all') {
      try {
        this.statistictService.getListWardOfDistrictCode(this.selectionDistrict).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.wardNames = result.data;

            console.log(this.wardNames)
          } else {
            this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }

  }


  onChangeWard(event) {
    this.selectionWard = event.target.value;
    if (this.selectionWard == '') {
      this.selectionWard = null;
    }
    console.log(this.selectionWard)

  }

  isDisabledStatisticBtn() {
    if (this.selectionDataId == "") {
      return true
    }
    else if (this.selectionDataId != '' && this.selectionCriterionId) {
      return false
    }
    else if (this.selectionDataId != '' && this.selectionDistrict) {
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
    this.statisticByTimeId = null;
    this.selectionDistrict = null;
    this.selectionWard = null;
    this.selectionCriterionId = null;
    this._selectbox.refresh();
    this.selectionDataId = null;
    this.statistictService.shreData('change');
  }

}
