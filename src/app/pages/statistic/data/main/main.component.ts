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
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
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
  selectionMonth = null;
  selectionQuarter: string = null;
  selectionYear = null;
  selectionDistrict: string = null;
  selectionWard: string = null;
  serkey: string = "";
  timeSatistic: any;
  areaSatistic: any;
  critrrionSatistic: any;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @Output() onClose = new EventEmitter<object>();

  isHiddenEditorWidget: boolean = true;
  selectboxTitle: string = "search-widget-selectbox_title";
  selectboxTitleCriterion: string = "statistic-select-criterion";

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
    //generate month, quarter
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
          this.layer = result.data;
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
    this.checkTime();
    this.checkArea();
    this.checkCriterion();
    this.data = {
      classCode: this.selectionDataId,
      classSubCode: null,
      time: this.timeSatistic,
      area: this.areaSatistic,
      criteria: this.critrrionSatistic
    }
    console.log(this.data)
    this.callApi(this.data);
  }
  callApi(data) {
    this.statistictService.shreData(dataexample1);

    // try {
    //   this.statistictService.createReportCtrol(data).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.statistictService.shreData(result);
    //       this.toast.success(result.message);

    //       this.statistictService.shreData(dataexample);
    //     } else {
    //       this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.toast.error(error.statusText);
    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
  }
  check() {
    if (this.statisticByTimeId == 'year' && this.selectionYear == null) {
      this.selectionYear = 0;
    }
    if (this.statisticByTimeId == 'quarter' && this.selectionQuarter == null) {
      this.selectionQuarter = 'all'
    }
    if (this.statisticByTimeId == 'month' && this.selectionMonth == null) {
      this.selectionMonth = 0;
    }
  }
  checkTime() {

    if (this.selectionYear == null && this.selectionQuarter == null && this.selectionMonth == null && this.selectionFromDate == null && this.selectionToDate == null) {
      this.timeSatistic = null;
    }
    else {
      if (this.selectionYear != null) {
        this.selectionYear = parseFloat(this.selectionYear);
      }
      if (this.selectionMonth != null) {
        this.selectionMonth = parseFloat(this.selectionMonth);
      }
      this.timeSatistic = {
        year: this.selectionYear,
        quarter: this.selectionQuarter,
        month: this.selectionMonth,
        timeStart: this.selectionFromDate,
        timeEnd: this.selectionToDate
      }
    }
  }
  checkArea() {
    if (this.selectionWard == null && this.selectionDistrict != null) {
      this.selectionWard = 'all';
    }
    if (this.selectionWard == null && this.selectionDistrict == null) {
      this.areaSatistic = null;
    }
    else this.areaSatistic = {
      districtCode: this.selectionDistrict,
      wardCode: this.selectionWard
    }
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
    if (this.selectionCriterionId == '') { this.selectionCriterionId = null }
    console.log(this.selectionCriterionId)
  }

  onChangeMonth($event) {
    this.selectionMonth = $event.target.value;
    if (this.selectionMonth == '') { this.selectionMonth = null }

    console.log(this.selectionMonth);

  }

  onChangeYear($event) {
    this.selectionYear = $event.target.value;
    if (this.selectionYear == '') { this.selectionYear = null }
    console.log(this.selectionYear);


  }

  onChangeQuarter($event) {
    this.selectionQuarter = $event.target.value;
    console.log(this.selectionQuarter);
    switch (this.selectionQuarter) {
      case '1stQuarter': return this.selectionQuarter = 'I';
      case '2ndQuarter': return this.selectionQuarter = 'II';
      case '3rdQuarter': return this.selectionQuarter = 'III';
      case '4thQuater': return this.selectionQuarter = 'IV';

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
    if ( this.selectionDistrict != null && this.selectionDistrict != 'all') {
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
    // if (this.selectionDataId == "") {
    //   return true
    // }
    // else if (this.selectionDataId != '' && this.selectionCriterionId) {
    //   return false
    // }
    // else if (this.selectionDataId != '' && this.selectionDistrict) {
    //   return false
    // }
    // else {
    //   switch (this.statisticByTimeId) {
    //     case "d2d":
    //       if (this.selectionFromDate && this.selectionToDate) return false;
    //       else return true;
    //     case "month":
    //       // if(this.selectionYear == null) return true
    //       if (this.selectionYear) return false;
    //       else return true;
    //     case "quarter":
    //       if (this.selectionYear) return false;
    //       // if(this.selectionYear == null) return true
    //       else return true;
    //     case "year":
    //       if (this.selectionYear) return false;
    //       else return true;
    //     default:
    //       return true;
    //   }
    // }

    return false;
  }
  open() {
    this._selectbox.refresh();
    this.isHiddenEditorWidget = false;
  }

}
