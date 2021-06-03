import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';


@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  selectedStepId: string = "";

  constructor() { }

  ngOnInit(): void {
  }

  changeSelectData($event){
    this.selectedStepId = $event;
    console.log(this.selectedStepId)
  }
}
