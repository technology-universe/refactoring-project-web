import { Component, OnInit, ViewChild } from '@angular/core';
import { AdmstrProcedSectorModel, AdmstrProcedModel, SelectionModel } from './shared/models/bp.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfigProcStepComponent } from './tabs/config-proc-step/config-proc-step.component';

@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  @ViewChild(ConfigProcStepComponent) _configProcStepComponent: ConfigProcStepComponent;

  @ViewChild('tabset') _tabset;
  active: string;

  constructor(public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
  }


  onSelectionDataToConfig(data: SelectionModel) {
    this.selectedAdmstrProced = data.admstrProced;
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
  }

  changeTab($event) {
    this.active = $event.nextId;
    let data = {
      admstrProced: this.selectedAdmstrProced,
      admstrProcedSector: this.selectedAdmstrProcedSector
    } as SelectionModel;
    this.onSelectionDataToConfig(data);
  }
}
