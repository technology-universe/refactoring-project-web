import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'factual-appraisal',
  templateUrl: './factual-appraisal.component.html',
  styleUrls: ['./factual-appraisal.component.scss']
})
export class FactualAppraisalComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor() { }

  ngOnInit(): void {
  }

}
