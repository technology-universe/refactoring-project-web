import { Component, OnInit, ViewChild } from '@angular/core';
import { RecipientComponent } from './recipient/recipient.component';
import { BPService } from './shared/services/bp.service';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel, SelectionModel, ProcessModel } from './shared/models/bp.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfigProcStepComponent } from './config-proc-step/config-proc-step.component';

@Component({
  selector: 'app-business-process-config',
  templateUrl: './business-process-config.component.html',
  styleUrls: ['./business-process-config.component.scss']
})
export class BusinessProcessConfigComponent implements OnInit {
  selectedStepId: string = "";
  selectedProcess: ProcessModel = new ProcessModel;
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  @ViewChild(RecipientComponent) _recipientComponent;
  @ViewChild(ConfigProcStepComponent) _configProcStepComponent: ConfigProcStepComponent;
  
  constructor(private bpService: BPService, private authService: AuthService, public toast: ToastrService, public translate: TranslateService) { }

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
    this.selectedProcess = data.process;
    this._configProcStepComponent.subcribeOnSelectedProcess(this.selectedProcess);
  }
}
