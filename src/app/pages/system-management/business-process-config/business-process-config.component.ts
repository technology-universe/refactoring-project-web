import { Component, OnInit, ViewChild } from '@angular/core';
import { RecipientComponent } from './recipient/recipient.component';
import { BPService } from './shared/services/bp.service';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel, SelectionModel } from './shared/models/bp.model';

@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  selectedStepId: string = "";
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  @ViewChild(RecipientComponent) _recipientComponent;
  
  constructor(private bpService: BPService) { }

  ngOnInit(): void {
  }

  changeSelectData($event){
    this.selectedStepId = $event;
  }

  onDeleteStep(){
    this._recipientComponent.subscribeOnDeleteStep();
  }

  onSelectionDataToConfig(data: SelectionModel) {
    this.selectedAdmstrProced = data.admstrProced;
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    console.log(data)
  }
}
