import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'file-appraisal',
  templateUrl: './file-appraisal.component.html',
  styleUrls: ['./file-appraisal.component.scss']
})
export class FileAppraisalComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor() { }

  ngOnInit(): void {
  }

}
