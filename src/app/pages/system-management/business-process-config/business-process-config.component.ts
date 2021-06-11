import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  selectedStepId: string = "";

  constructor() { }

  ngOnInit(): void {
  }

  changeSelectData($event){
    this.selectedStepId = $event;
  }
}
