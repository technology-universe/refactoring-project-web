import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Location } from '@angular/common';
import { ReportService } from '../shared/services/report.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { statistic, listStatisticExample } from '../shared/sharemodles/models';


@Component({
  selector: 'app-statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.scss']
})
export class StatisticComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  listStatistic: statistic[] = listStatisticExample;
  active: string;
  selectedStatistic: statistic;
  @ViewChild('tabset') tabset;

  constructor(
    public activatedRoute: ActivatedRoute,
    private location: Location,
    private router: Router,
    private statisticService: ReportService,
    public toast: ToastrService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.active = params.id;
    })
  }

  ngOnInit(): void {
    // this.loadListStatistic();
  }
  addStatistic() {
    this.router.navigateByUrl('/statistic/create');

  }
  ngAfterViewInit(): void {
    if (!this.active) this.active = "dataTable";
    this.tabset.select(this.active);
  }
  changeTab($event) {
    this.active = $event.nextId;
    this.location.replaceState('statistic/example/' + this.active);
  }
  // loadListStatistic() {
  //   try {
  //     this.statisticService.getListDistrict().subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         // this.dataTable = result.data;
  //         // this.allDataTable = this.dataExample.dataChart;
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
  selectStatistic(e){
    this.router.navigateByUrl('/statistic/create');
    // this.statisticService.shreStatistic(e.value);
  }

}
