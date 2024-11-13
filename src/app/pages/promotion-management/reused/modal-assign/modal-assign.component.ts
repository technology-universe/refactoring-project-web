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
  promotionResult: any;
  selectAssignee: Assignee;
  assigneeId: string = '';
  promotionResultCode: string = '';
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
    this.documentService.getListAssignee(this.nextProcStepLinkId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listAssignee = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      })
  }
  getPromotionResult() {
    this.documentService.getPromotionResult().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.promotionResult = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      })
  }
  onChangeAssignee(event) {
    this.assigneeId = event.id;
  }
  onChangePromotionResult(code: string) {
    this.promotionResultCode = code;
  }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;
      this.dateAssign = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');

    }
  }
  isDisabled() {
    if(!this.assigneeId || !this.note || !this.promotionResultCode)
    {
      return true
    }
    return false
  }

  open(name, documentIdList, item) {
    this.assignDocs=[];
    this.title = name;
    this.nextProcStepLinkId = item.id;
    this.note = "";
    this.getAssignee();
    this.getPromotionResult();
    this.createAssignDocs(documentIdList);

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
      promotionResultCode: this.promotionResultCode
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
  }
}
