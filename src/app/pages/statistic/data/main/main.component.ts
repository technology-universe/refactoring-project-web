import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { districtName, districtNames, layer, layerName, statistic, wardName, wardNames } from '../../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../../shared/services/report.service';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { DateTimeModel } from '@shared/models/global.model';
import { ReportSaveModalComponent } from '../report-save-modal/report-save-modal.component';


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
  districtName: districtNames[] = districtName;
  wardName: wardNames[] = wardName;
  wardNames: wardNames[] = [];
  layer: layer[] = layerName;

  /////////////
  @ViewChild(ReportSaveModalComponent) saveReportModal;

  monthsOfYear: DateTimeModel[] = [];
  quartersOfYear: DateTimeModel[] = [];
  selectionDataId: string = "";
  selectionCriterionId: string = "";
  statisticByTimeId: string = "";
  selectionFromDate: string = "";
  selectionToDate: string = "";
  selectionMonth: string = "";
  selectionQuarter: string = "";
  selectionYear: string = "";
  selectionDistrict: string = "";
  selectionWard: string = "";

  constructor(
    private statistictService: ReportService,
    public activatedRoute: ActivatedRoute,
    public routerService: Router,
    private location: Location,
    public translate: TranslateService,
    public baseService: BasicService   
  ) {

  }



  ngOnInit(): void {
    //generate month, quarter
    this.monthsOfYear = this.baseService.generateMonthsOfYear();
    this.quartersOfYear = this.baseService.generateQuartersOfYear();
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
    let data = {
      stat_time_type: this.statisticByTimeId,
      criterion: this.selectionCriterionId,
      year: this.selectionYear,
      month: this.selectionMonth,
      quarter: this.selectionQuarter,
      from_date: this.selectionFromDate,
      to_date: this.selectionToDate,
      district: this.selectionDistrict,
      ward: this.selectionWard
    }
    console.log(data)
  }

  ////////
  onChangeRangeByTime($event){
    this.statisticByTimeId = $event.target.value;
    this.selectionYear = "";
    this.selectionMonth = "";
    this.selectionQuarter = "";
    this.selectionFromDate = "";
    this.selectionToDate = "";
  }

  onChangeLayer($event) {
    this.selectionDataId = $event.target.value;
    this.selectionCriterionId = "";
  }
  
  onChangeCriterion($event){
    this.selectionCriterionId = $event.target.value;
  }

  onChangeMonth($event){
    this.selectionMonth = $event.target.value;
  }

  onChangeYear($event){
    this.selectionYear = $event.target.value;
  }

  onChangeQuarter($event){
    this.selectionQuarter = $event.target.value;
  }

  onChangeDistrict(event) {
    this.selectionDistrict = event.target.value;

    this.wardNames = [];    
    let iddist = this.letIdDistrict( this.selectionDistrict);
    for (let i = 0; i < this.wardName.length; i++) {
      let id2OfWard = this.wardName[i].id2;
      if (iddist === id2OfWard) {
        this.wardNames.push(this.wardName[i]);
      }
    }
  }

  onChangeDistrict1(districtName) {
    // let districtName = event.target.value;
    let iddist = this.letIdDistrict(districtName);
    for (let i = 0; i < this.wardName.length; i++) {
      let id2OfWard = this.wardName[i].id2;
      if (iddist === id2OfWard) {
        this.wardNames.push(this.wardName[i]);
      }
    }
  }

  letIdDistrict(name) {
    for (let i = 0; i < this.districtName.length; i++) {
      if (name === this.districtName[i].name) {
        return this.districtName[i].id2;
      }
    }
  }

  onChangeWard(event) {
    this.selectionWard = event.target.value;
  }

  isDisabledStatisticBtn(){
    if (this.selectionDataId == "" || this.selectionCriterionId == "" || this.statisticByTimeId == "") {
      return true
    } else {
      switch (this.statisticByTimeId) {
        case "d2d":
          if (this.selectionFromDate && this.selectionToDate) return false;
          else return true;      
        case "month":
          if (this.selectionMonth && this.selectionYear) return false;
          else return true; 
        case "quarter":
          if (this.selectionQuarter && this.selectionYear) return false;
          else return true; 
        case "year":
          if (this.selectionYear) return false;
          else return true; 
        default:
          return true;
      }
    }
  }
}
