import { Component, OnInit, ViewChild } from '@angular/core';
import { RecipientComponent } from './recipient/recipient.component';

@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  selectedStepId: string = "";
  @ViewChild(RecipientComponent) _recipientComponent;
  constructor() { }

  ngOnInit(): void {
  }

  changeSelectData($event){
    this.selectedStepId = $event;
  }

  onDeleteStep(){
    this._recipientComponent.subscribeOnDeleteStep();
  }
}
