import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface, Position } from 'ngx-perfect-scrollbar';
import { districtName, districtNames, layer, layerName, statistic, wardName, wardNames } from '../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../shared/services/report.service';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { DaterangepickerDirective } from 'ngx-daterangepicker-material';

const moment = _moment;

@Component({
  selector: 'app-creat-statistic',
  templateUrl: './creat-statistic.component.html',
  styleUrls: ['./creat-statistic.component.scss']
})
export class CreatStatisticComponent implements OnInit {
  formatdate = 'dd/MM/yyyy';
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  actionFormGroup: FormGroup;
  districtName: districtNames[] = districtName;
  wardName: wardNames[] = wardName;
  wardNames: wardNames[] = [];
  layer: layer[] = layerName;
  model: { start: Date , end: Date  };
  active: string;
  statistics: statistic = {
    layer: "",
    criterion: "",
    zoneDistrict: "",
    zoneWard: "",
    name: "",
    datepicker: {
      start: "",
      end: ""
    }
  };
  toStr = JSON.stringify;
  ranges: any = {
    'Năm hiện tại': [moment().startOf('year'), moment().endOf('year')],
    'Quý 1': [moment({ months: 1 }).startOf('quarter'), moment({ months: 1 }).endOf('quarter')],
    'Quý 2': [moment({ months: 3 }).startOf('quarter'), moment({ months: 3 }).endOf('quarter')],
    'Quý 3': [moment({ months: 6 }).startOf('quarter'), moment({ months: 6 }).endOf('quarter')],
    'Quý 4': [moment({ months: 9 }).startOf('quarter'), moment({ months: 9 }).endOf('quarter')],
    'Tháng hiện tại': [moment().startOf('month'), moment().endOf('month')],
  }
  @ViewChild('tabset') tabset;
  @ViewChild(DaterangepickerDirective, { static: false }) pickerDirective: DaterangepickerDirective;

  constructor(private router: Router,
    private statistictService: ReportService,
    public activatedRoute: ActivatedRoute,
    private location: Location,
    public translate: TranslateService,
    
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.active = params.id;
    })

  }



  ngOnInit(): void {
    this.model={
      start: new Date(),
      end : new Date()
    }
    this.actionFormGroup = new FormGroup({
      layer: new FormControl('', [Validators.required]),
      criterion: new FormControl('', [Validators.required]),
      zoneDistrict: new FormControl(''),
      zoneWard: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      datepicker: new FormControl('', [Validators.required])
    });
    this.statistictService.statisticOb.subscribe(res => {
      if (res != '') {
        this.statistics = res;
        this.onChangeDistrict1(this.statistics.zoneDistrict);
        this.model = {
          start: new Date(this.statistics.datepicker.start),
          end: new Date(this.statistics.datepicker.end)
        }
        this.statistictService.shreData(res);
      }
    })

  }
  saveStatistic() {
    this.router.navigateByUrl('/statistic');

    //bug
    const form = this.actionFormGroup.value;
    let data = {
      layer: form.layer,
      criterion: form.criterion,
      zoneDistrict: form.zoneDistrict,
      zoneWard: form.zoneWard,
      name: form.name,
      datepicker: form.datepicker,
    }

    this.statistictService.shreData(data);
    console.log(data)

  }
  onChangeDistrict(event) {
    this.wardNames = [];

    let districtName = event.target.value;
    let iddist = this.letIdDistrict(districtName);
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
  onChangeWard(event) {
    let nameward = event.target.value;
  }
  onChangeLayer(e) {
    let layername = e.target.value;
  }
  statistic() {
    const form = this.actionFormGroup.value;
    let data = {
      layer: form.layer,
      criterion: form.criterion,
      zoneDistrict: form.zoneDistrict,
      zoneWard: form.zoneWard,
      name: form.name,
      datepicker: form.datepicker,
    }

    this.statistictService.shreData(data);
    console.log(data)
  }
  ngAfterViewInit(): void {
    if (!this.active) this.active = "dataTable";
    this.tabset.select(this.active);
  }
  changeTab($event) {
    this.active = $event.nextId;
    // let url =this.router.url;
    this.location.replaceState('statistic/create/' + this.active);
  }
  letIdDistrict(name) {
    for (let i = 0; i < this.districtName.length; i++) {
      if (name === this.districtName[i].name) {
        return this.districtName[i].id2;
      }
    }

  }


  openDatepicker() {
 
    this.pickerDirective.open();
    // this.pickerDirective.setPosition();
  }


}
