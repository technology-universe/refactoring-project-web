import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CacheAll } from '@app/core/lib/cache';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DocumentService } from '../../shared/services/document.service';
import { Assign, assignDocs, Assignee } from '../../shared/models/document.model';
import { formatDate } from '@angular/common';

@Component({
  selector: 'modal-assign',
  templateUrl: './modal-assign.component.html',
  styleUrls: ['./modal-assign.component.scss']
})
export class ModalAssignComponent implements OnInit {
  moverName: string;
  dateAssign: string;
  note: string = '';
  title: string = "";
  listAssignee: Assignee[] = [];
  selectAssignee: Assignee;
  assigneeId: string = '';
  documentId: string;
  nextProcStepLinkId: string;
  assignDocs: assignDocs[] = [];
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;


  @ViewChild('ModalAssign') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private documentService: DocumentService,

    public authService: AuthService,


  ) {
    if (!this.size) this.size = 'md'; 
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.getUsername();
  }
  getAssignee() {
    try {
      this.documentService.getListAssignee(this.nextProcStepLinkId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listAssignee = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
          if (error.statusText && error.statusText == "Unknown Error") {
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);

        })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeAssignee(event) {
    this.assigneeId = event.id;
  }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;
      this.dateAssign = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');

    } else {
    }
  }
  isDisabled() {
    if (this.assigneeId == '') {
      return true
    }
    return false
  }

  open(name, docID, item) {
    this.assignDocs=[];
    this.title = name;
    this.documentId = docID;
    this.nextProcStepLinkId = item.id;
    this.note = "";
    this.getAssignee();
    this.createAssignDocs(this.documentId);
   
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
  clickAssign() {
    let data: Assign = {
      assignDocs: this.assignDocs,
      assigneeId: this.assigneeId,
      assignedAt: this.dateAssign,
      assignedNote: this.note,
    }
    this.onClick.emit(data);
  }
  createAssignDocs(data) {
    for (let i = 0; i < data.length; i++) {
      let assignDoc: assignDocs = {
        documentId: data[i],
        nextProcStepLinkId: this.nextProcStepLinkId,
      }
      this.assignDocs.push(assignDoc)
    }
    console.log(this.assignDocs)
  }
}
