import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';


@Component({
  selector: 'app-statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.scss']
})
export class StatisticComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  constructor(private router : Router, 
) { 

  }

  ngOnInit(): void {
  }
  addStatistic(){
    this.router.navigateByUrl('statistic/create');

  }

}
