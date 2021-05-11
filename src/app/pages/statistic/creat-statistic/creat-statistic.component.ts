import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { districtName, districtNames, wardName, wardNames } from '../shared/sharemodles/models';
import * as _moment from 'moment';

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
  model: {startDate: Date, endDate: Date};
  selected: {startDate: Date, endDate: Date};
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  constructor(private router: Router) { }

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      layer: new FormControl('', [Validators.required]),
      criterion: new FormControl('', [Validators.required]),
      zoneDistrict: new FormControl(''),
      zoneWard: new FormControl(''),
      name: new FormControl('', [Validators.required]),
      datapicker: new FormControl('', [Validators.required])
    });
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
  onChangeWard(event){
    let idward = event.target.value;
  }
}
