import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CriteriaChildComponent } from '../../../../modal/criteria-child/criteria-child.component';

@Component({
  selector: 'factual-appraisal',
  templateUrl: './factual-appraisal.component.html',
  styleUrls: ['./factual-appraisal.component.scss']
})
export class FactualAppraisalComponent implements OnInit {
  appraisalTypeCode:string="APPRAISE_ACTUAL";
  //pagination
  page: number;
  pageSize: number = 5;
  totalDocs: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  @ViewChild(CriteriaChildComponent) viewChildCri:any

  constructor() { }

  ngOnInit(): void {
  }
  changePage($event) {
    this.page = $event as number;
  }
  viewChildCriteria(){
    this.viewChildCri.open();
  }
}
