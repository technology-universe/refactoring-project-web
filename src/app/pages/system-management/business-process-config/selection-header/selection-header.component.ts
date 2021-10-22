import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel, SelectionModel, ProcessModel, ActionProcessModel } from '../shared/models/bp.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../shared/services/bp.service';
import { SelectionModalComponent } from './selection-modal/selection-modal.component';
import { CreateProcessModalComponent } from './create-process-modal/create-process-modal.component';
@Component({
  selector: 'selection-header',
  templateUrl: './selection-header.component.html',
  styleUrls: ['./selection-header.component.scss']
})
export class SelectionHeaderComponent implements OnInit {
  @Output() onSelection = new EventEmitter<object>();

  @ViewChild(SelectionModalComponent) _selectionModal: SelectionModalComponent;
  @ViewChild(CreateProcessModalComponent) _createProcessModalComponent: CreateProcessModalComponent;

  _totalAdmstrProcedSectors: AdmstrProcedSectorModel[] = [];
  _totalAdmstrProceds: AdmstrProcedModel[] = [];
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  selectedProcess: ProcessModel = new ProcessModel;

  constructor(public authService: AuthService, private bpService: BPService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.getListAdmstrProcedSectors();
    this.getListAdmstrProceds();
  }
  // Lĩnh vực
  getListAdmstrProcedSectors(){
    try {
      this.bpService.listAdmstrProcedSectors("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._totalAdmstrProcedSectors = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  // Thủ tục hành chính
  getListAdmstrProceds(){
    try {
      this.bpService.listAdmstrProceds("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._totalAdmstrProceds = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  openSelectionModal(){
    let data = {
      admstrProcedSectorId:  this.selectedAdmstrProcedSector.id,
      admstrProcedId: this.selectedAdmstrProced.id,
      admstrProcedSector: this.selectedAdmstrProcedSector,
      admstrProced: this.selectedAdmstrProced
    } as OpenSelectionModalModel;

    this._selectionModal.open(data);
  }

  submitSelection(data: OpenSelectionModalModel){
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    this.selectedAdmstrProced = data.admstrProced;
    this.getProcessByAPSAndAP(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id);
    this._selectionModal.close();
  }

  getProcessByAPSAndAP(admstrProcedSectorId: string, admstrProcedId: string){
    try {
      this.bpService.listProcs(admstrProcedSectorId, admstrProcedId, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          if (result.data.length > 0) this.selectedProcess = result.data[0] as ProcessModel;
          else this.selectedProcess = new ProcessModel;

          let returData = {
            admstrProcedSector: this.selectedAdmstrProcedSector,
            admstrProced: this.selectedAdmstrProced,
            process: this.selectedProcess
          } as SelectionModel;

          this.onSelection.emit(returData);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  openUpdateProcessModal(name: string){
    let data = {
      action: "update",
      data: name
    }
    this._createProcessModalComponent.open(data);
  }

  openCreateProcessModal(){
    let data = {
      action: "create",
      data: null
    }
    this._createProcessModalComponent.open(data);
  }

  submitActionProcess($event){
    console.log($event)
    let data = {
      name: $event.name,
      admstrProcedSector: {
        id: this.selectedAdmstrProcedSector.id
      } 
    } as ActionProcessModel;
    if (this.selectedAdmstrProced.id) data.admstrProced = {
      id: this.selectedAdmstrProced.id
    }

    let type = $event.action;
    if (type === "create") this.submitCreateProcess(data)
    if (type === "update") this.submitUpdateProcess(this.selectedProcess.id, data)
  }

  submitCreateProcess(data: ActionProcessModel){
    try {
      this.bpService.createProc(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result)
          this.getProcessByAPSAndAP(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id);
          this._createProcessModalComponent.close();
          this.toast.success(this.translate.instant("busi-proc-config-process_create-success"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  submitUpdateProcess(id: string, data: ActionProcessModel){
    try {
      this.bpService.updateProc(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._createProcessModalComponent.close();
          this.getProcessByAPSAndAP(this.selectedAdmstrProcedSector.id, this.selectedAdmstrProced.id);
          this.toast.success(this.translate.instant("busi-proc-config-process_update-success"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

}
