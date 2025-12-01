import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { DataOld } from '../../share/modal/model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { appendTokenToUrl } from '@app/core/utils/token.util';

@Component({
  selector: 'app-view-record',
  templateUrl: './view-record.component.html',
  styleUrls: ['./view-record.component.scss']
})
export class ViewRecordComponent implements OnInit {
  closeResult: string;
  modalReference: NgbModalRef;
  isLoading: boolean = true;
  title: string = "";
  content: string;
  srcUrl: string;
  isCreateModal: boolean = true;
  actionType: string;
  permissionObjId: string;

  @ViewChild('viewFile') modal: any;
  @Input() size: string;
  @Output() onClick = new EventEmitter<object>();
  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    public authService: AuthService,
    private modalService: NgbModal,
  ) {
    if (!this.size) this.size = 'lg'; 
  }
  ngOnInit(): void {}
  contentLoaded() {
    this.isLoading = false;
  }
  open(data: DataOld) {
    this.srcUrl = data.fileURL;
    if (!this.srcUrl) {
      this.isLoading = false;
    }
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
  appendTokenToUrl = appendTokenToUrl;
}
