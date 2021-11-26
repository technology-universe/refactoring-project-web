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
import { Location } from '@angular/common'; 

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
    public translate: TranslateService, private bpService: BPService, private routerService: Router,
    private location: Location) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg

    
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
    this.getAdmstrProced(this.admstrProcedSector.id)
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
    this.close()
    localStorage.setItem('admstrProcedSectorId', this.admstrProcedSector.id);
    localStorage.setItem('admstrProcedSectorName', this.admstrProcedSector.name);
    localStorage.setItem('admstrProcedId', this.selectedAdmstrProced.id);
    localStorage.setItem('admstrProcedName', this.selectedAdmstrProced['data']['name']);
    // this.routerService.navigate(['/major-handling/criteria-management/config', {
    //   admstrProcedSectorId: this.admstrProcedSector.id,
    //   admstrProcedSectorName: this.admstrProcedSector.name,
    //   admstrProcedId: this.selectedAdmstrProced.id,
    //   admstrProcedName: this.selectedAdmstrProced['data']['name']
    // }]);
    if (this.routerService.url == '/major-handling/criteria-management/config') {
      this.routerService.routeReuseStrategy.shouldReuseRoute = () => false;
      this.routerService.onSameUrlNavigation = 'reload';
      this.routerService.navigate(['/major-handling/criteria-management/config']);
    }
    else {
      this.routerService.navigate(['/major-handling/criteria-management/config']);
    }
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  close() {
    this.modalReference.close();
  }
}
