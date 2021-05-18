import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {Location} from '@angular/common'; 


@Component({
  selector: 'app-statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.scss']
})
export class StatisticComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  active: string;
  @ViewChild('tabset') tabset;

  constructor( 
    public activatedRoute: ActivatedRoute,
    private location: Location,
    private router:Router) { 
    this.activatedRoute.params.subscribe(params => {
      this.active = params.id;
    })
  }

  ngOnInit(): void {
  }
  addStatistic(){
    this.router.navigateByUrl('/statistic/create');

  }
  ngAfterViewInit(): void {
    if (!this.active) this.active = "dataTable";
    this.tabset.select(this.active); 
  }
  changeTab($event){
    this.active = $event.nextId;
    this.location.replaceState('statistic/example/'+ this.active);
  }

}
