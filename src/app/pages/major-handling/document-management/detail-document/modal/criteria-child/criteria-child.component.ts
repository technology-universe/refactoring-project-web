import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { admstrProcedCriteria } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'criteria-child',
  templateUrl: './criteria-child.component.html',
  styleUrls: ['./criteria-child.component.scss']
})
export class CriteriaChildComponent implements OnInit {

  @ViewChild('criteriaChild') criteriaChild: any;

  admstrProcedCriteria: admstrProcedCriteria[] = [];
  admstrProcedCriteriaChild: admstrProcedCriteria[] = [];
  closeResult: string;
  modalReference: NgbModalRef;

  @Input() size: string;
  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,
    private authService: AuthService) {
    if (!this.size) this.size = 'lg'; //size: sm, md, lg
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {

  }




  clickLink() {
    this.modalReference.close();
  }

  open(data, dataChild) {
    // console.log(data)
    this.admstrProcedCriteria = data;
    this.admstrProcedCriteriaChild = dataChild;
    this.modalReference = this.modalService.open(this.criteriaChild, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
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

  close() {
    this.modalReference.close();
  }

  // chua lam
  getCriteriaChild() {
    try {
      this.documentService.getProcStepLinkByID("a", "b").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result);
          // this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }


}
