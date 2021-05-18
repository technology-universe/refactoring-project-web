import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {  dataTable, districtName, districtNames, layer, layerName, wardName, wardNames } from '../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../shared/services/report.service';
import {Location} from '@angular/common'; 
import { TranslateService } from '@ngx-translate/core';

const moment = _moment;

@Component({
  selector: 'app-creat-statistic',
  templateUrl: './creat-statistic.component.html',
  styleUrls: ['./creat-statistic.component.scss']
})
export class CreatStatisticComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  actionFormGroup: FormGroup;
  districtName: districtNames[] = districtName;
  wardName: wardNames[] = wardName;
  wardNames: wardNames[] = [];
  layer: layer[] = layerName;
  model: { startDate: Date, endDate: Date };
  selected: { startDate: Date, endDate: Date };
  active: string;
  ranges : any;
  @ViewChild('tabset') tabset;

  // "statistic-select-this-month":"Tháng hiện tại",
  // "statistic-select-quarter-1":"Quý 1",
  // "statistic-select-quarter-2":"Quý 2",
  // "statistic-select-quarter-3":"Quý 3",
  // "statistic-select-quarter-4":"Quý 4",
  // "statistic-select-this-year":"Năm hiện tại",


  constructor(private router: Router,
    private ReportService : ReportService,
    public activatedRoute: ActivatedRoute,
    private location: Location,
    public translate: TranslateService

    ) { 
      this.activatedRoute.params.subscribe(params => {
        this.active = params.id;
      })
      this.ranges = {
        '' :[moment().subtract(1, 'days'), moment().subtract(1, 'days')],
        'Today': [moment(), moment()],
        'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
        'Last 7 Days': [moment().subtract(6, 'days'), moment()],
        'Last 30 Days': [moment().subtract(29, 'days'), moment()],
        'This Month': [moment().startOf('month'), moment().endOf('month')],
        'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
      }
    }



  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      layer: new FormControl('', [Validators.required]),
      criterion: new FormControl('', [Validators.required]),
      zoneDistrict: new FormControl(''),
      zoneWard: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      datapicker: new FormControl('', [Validators.required])
    });
    var abc = this.translate.instant('statistic-select-this-4');

    
  }
  backStatistic() {
    this.router.navigateByUrl('/statistic');
  }
  onChangeDistrict(event) {
    let iddist = event.target.value;
    for (let i = 0; i < this.wardName.length; i++) {
      let id2OfWard = this.wardName[i].id2;
      if (iddist === id2OfWard) {
        this.wardNames.push(this.wardName[i]);
      }
    }
  }
  onChangeWard(event) {
    let idward = event.target.value;
  }
  onChangeLayer(e) {
    let layername = e.target.value;
  }
  statistic() {
    const form = this.actionFormGroup.value;
    let data ={
      layer: form.layer,
      criterion: form.criterion,
      zoneDistrict: form.zoneDistrict,
      zoneWard: form.zoneWard,
      name: form.name,
      datapicker: form.datapicker,
    }
    this.ReportService.shreData(data);
  }
  ngAfterViewInit(): void {
    if (!this.active) this.active = "dataTable";
    this.tabset.select(this.active); 
  }
  changeTab($event){
    this.active = $event.nextId;
    // let url =this.router.url;
    this.location.replaceState('statistic/create/'+ this.active);
  }
  SavePDF(){

  }


}
