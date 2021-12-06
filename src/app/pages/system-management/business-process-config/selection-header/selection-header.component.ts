import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel, SelectionModel } from '../shared/models/bp.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BPService } from '../shared/services/bp.service';
import { SelectionModalComponent } from './selection-modal/selection-modal.component';
@Component({
  selector: 'selection-header',
  templateUrl: './selection-header.component.html',
  styleUrls: ['./selection-header.component.scss']
})
export class SelectionHeaderComponent implements OnInit {
  @Output() onSelection = new EventEmitter<SelectionModel>();

  @ViewChild(SelectionModalComponent) _selectionModal: SelectionModalComponent;

  _totalAdmstrProcedSectors: AdmstrProcedSectorModel[] = [];
  _totalAdmstrProceds: AdmstrProcedModel[] = [];
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;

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
          this.selectedAdmstrProcedSector = this._totalAdmstrProcedSectors[0];
          this.getListAdmstrProcedsByAPSId(this.selectedAdmstrProcedSector.id)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getListAdmstrProcedsByAPSId(admstrProcedSectorId: string){
    try {
      this.bpService.listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedAdmstrProced = result.data[0];
          if (this.selectedAdmstrProcedSector.id && this.selectedAdmstrProced.id) this.onSelection.emit({
            admstrProcedSector: this.selectedAdmstrProcedSector,
            admstrProced: this.selectedAdmstrProced
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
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
    this.onSelection.emit({
      admstrProcedSector: this.selectedAdmstrProcedSector,
      admstrProced: this.selectedAdmstrProced
    })
    this._selectionModal.close();
  }
}
