import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NavigationExtras, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { AdmstrProcedModel, AdmstrProcedSectorModel } from '../../shared/models/bp.model';
import { BPService } from '../../shared/services/bp.service';

@Component({
  selector: 'admstr-proced-selection-modal',
  templateUrl: './admstr-proced-selection-modal.component.html',
  styleUrls: ['./admstr-proced-selection-modal.component.scss']
})
export class AdmstrProcedSelectionModalComponent implements OnInit {
  @ViewChild('admstrProcedModal') modal: any;
  @ViewChild('select') select_w_search;
  @Input() size: string;
  @Output() onClick = new EventEmitter<object>();

  closeResult: string;
  modalReference: NgbModalRef;
  actionFormGroup: FormGroup;
  listAdmstrProced: AdmstrProcedModel[] = []
  admstrProcedSector: AdmstrProcedSectorModel
  selectedAdmstrProced: AdmstrProcedModel
  searchKey: string = ""

  constructor(public authService: AuthService, private modalService: NgbModal, public toast: ToastrService,
    public translate: TranslateService, private bpService: BPService, private routerService: Router) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg

    this.getAdmstrProced(this.searchKey)
  }

  ngOnInit(): void {
  }

  open(data: any) {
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
    this.admstrProcedSector = data.admstrProcedSector;
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  clickLink() {
    let returnData = {
      admstrProcedSector: this.admstrProcedSector,
      admstrProced: this.selectedAdmstrProced
    }

    let navigationExtras: NavigationExtras = {
      state: {
        returnData: returnData
      }
    }
    this.close()
    this.routerService.navigate(['major-handling/criteria-management/config'], navigationExtras);
  }

  onSelect(data: any) {
    this.selectedAdmstrProced = data;
  }

  getAdmstrProced(admstrProcedSectorId: string) {
    try {
      this.bpService.listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listAdmstrProced = result.data as AdmstrProcedModel[];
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

  close() {
    this.modalReference.close();
  }
}
