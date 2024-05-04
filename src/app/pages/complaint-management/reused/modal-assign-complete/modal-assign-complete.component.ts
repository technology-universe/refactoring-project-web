import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CacheAll } from '@app/core/lib/cache';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { formatDate } from '@angular/common';
import {
  Assign,
  Assignee,
  assignDocs,
} from '@app/pages/major-handling/shared/models/document.model';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';

@Component({
  selector: 'app-modal-assign-complete',
  templateUrl: './modal-assign-complete.component.html',
  styleUrls: ['./modal-assign-complete.component.scss'],
})
export class ComplaintModalAssignCompleteComponent implements OnInit {
  moverName: string;
  dateAssign: string;
  note: string = '';
  title: string = '';
  selectAssignee: Assignee;
  assigneeId: string = '';
  nextProcStepLinkId: string;
  assignDocs: assignDocs[] = [];
  attachedFiles: any[] = [];
  fileType = 'ComplainLetterFile';
  @Output() onClick = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('ModalAssign') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string;

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private _complaintService: ComplaintService,

    public authService: AuthService
  ) {
    if (!this.size) this.size = 'md';
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.getUsername();
  }
  getAssignee(assignees) {
    // this._complaintService
    //   .getListComplainPBBaseStepUser('name', 'asc', '', {
    //     baseStepId: this.nextProcStepLinkId,
    //   })
    //   .subscribe(
    //     (rs) => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         this.listAssignee = result.data;
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result))
    //           this.toast.error(result.message);
    //       }
    //     },
    //     (error) => {
    //       this.toast.error(error.message);
    //     }
    //   );
  }
  onChangeAssignee(event) {
    this.assigneeId = event.id;
  }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(
        Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL))
      );

      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;
      this.dateAssign = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');
    } else {
    }
  }
  isDisabled() {
    if (this.assigneeId == '') {
      return true;
    }
    return false;
  }

  open(name, assignDocs, item, assignees) {
    this.assignDocs = assignDocs;
    this.title = name;
    this.nextProcStepLinkId = item.id;
    this.note = '';
    this.getAssignee(assignees);
    // this.createAssignDocs(documentIdList);

    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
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
    };
    this.onClick.emit(data);
  }
  createAssignDocs(data) {
    for (let i = 0; i < data.length; i++) {
      let assignDoc: assignDocs = {
        documentId: data[i],
        nextProcStepLinkId: this.nextProcStepLinkId,
      };
      this.assignDocs.push(assignDoc);
    }
  }

  handleOpenAttachedFilesModal($event) {
    const modalTitle = 'Đính kèm file';
    const title = '';
    const subTitle = '';
    this._attachFileModal.open(modalTitle, title, subTitle);
  }

  handleSubmitAttachedFiles($event) {
    this.attachedFiles = [...$event];
  }
}
