import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { StepModel } from '../../shared/models/step.model';
import { StepService } from '../../shared/services/step.service';
import { AdmstrProcedSectorModel, AdmstrProcedModel, OpenSelectionModalModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { SelectboxApsComponent } from './selectbox-aps/selectbox-aps.component';
@Component({
  selector: 'selection-modal',
  templateUrl: './selection-modal.component.html',
  styleUrls: ['./selection-modal.component.scss']
})
export class SelectionModalComponent implements OnInit {

  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('selectionModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  _totalAdmstrProcedSectors: AdmstrProcedSectorModel[] = [];
  availableAdmstrProceds: AdmstrProcedModel[] = [];

  selectedAdmstrProcedSector: AdmstrProcedSectorModel = new AdmstrProcedSectorModel;
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel;
  selectedAdmstrProcedSectorId: string = "";
  selectedAdmstrProcedId: string = "";

  titleSelectedAdmstrProcedSector: string = "busi-proc-config-selection_admstr_proced_sector-placeholder";
  titleSelectedAdmstrProced: string = "busi-proc-config-selection_admstr_proced-placeholder";

  constructor(public authService: AuthService,private bpService: BPService, public toast: ToastrService, public translate: TranslateService, 
    private modalService: NgbModal) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
  }

  clickLink(){
    let returnData = {
      admstrProcedSectorId:  this.selectedAdmstrProcedSector.id,
      admstrProcedId: this.selectedAdmstrProced.id,
      admstrProcedSector: this.selectedAdmstrProcedSector,
      admstrProced: this.selectedAdmstrProced
    } as OpenSelectionModalModel;
   
    this.onClick.emit(returnData);
  }

  open(data: OpenSelectionModalModel) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.getListAdmstrProcedSectors();
    this.selectedAdmstrProcedSectorId = data.admstrProcedSectorId;
    this.selectedAdmstrProcedId = data.admstrProcedId;
    this.selectedAdmstrProcedSector = data.admstrProcedSector;
    this.selectedAdmstrProced = data.admstrProced;
    if (this.selectedAdmstrProcedSectorId ) {
      this.titleSelectedAdmstrProcedSector = this.selectedAdmstrProcedSector.name;
      this.getListAdmstrProcedsByAPSId(this.selectedAdmstrProcedSectorId);
    } else {
      this.titleSelectedAdmstrProcedSector = "busi-proc-config-selection_admstr_proced_sector-placeholder";
      this.titleSelectedAdmstrProced = "busi-proc-config-selection_admstr_proced-placeholder";
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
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
  getListAdmstrProcedsByAPSId(admstrProcedSectorId: string){
    try {
      this.bpService.listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.availableAdmstrProceds = result.data;
          this.titleSelectedAdmstrProced = this.selectedAdmstrProced.name;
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

  onSelectAdmstrProcedSector($event){
    this.selectedAdmstrProcedSectorId = $event.id;
    this.selectedAdmstrProcedSector = $event.data;
    this.selectedAdmstrProcedId = "";
    this.selectedAdmstrProced = new AdmstrProcedModel;
    this.getListAdmstrProcedsByAPSId(this.selectedAdmstrProcedSectorId);
  }

  onSelectAdmstrProced($event){
    this.selectedAdmstrProcedId = $event.id;
    this.selectedAdmstrProced = $event.data;
  }
  
  isDisabledDropdownSelectAdmstrProced() {
    if (this.selectedAdmstrProcedSectorId) return false;
    else return true;
  }
}
