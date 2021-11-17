import { Component, OnInit, ViewChild } from '@angular/core';
import { BPService } from './shared/services/bp.service';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel, SelectionModel, ProcessModel } from './shared/models/bp.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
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

  constructor(private bpService: BPService, private authService: AuthService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
  }


  onSelectionDataToConfig(data: SelectionModel) {
    this.selectedAdmstrProced = data.admstrProced;
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    // this._configProcStepComponent.subcribeOnSelectedToProcess(data);
  }

  changeTab($event) {
    this.active = $event.nextId;
    let data = {
      admstrProced: this.selectedAdmstrProced,
      admstrProcedSector: this.selectedAdmstrProcedSector
    } as SelectionModel;
    if (this.active === "config") if (this._configProcStepComponent) this._configProcStepComponent.subcribeOnSelectedToProcess(data);
    // this.onSelectionDataToConfig(data);
  }
}
