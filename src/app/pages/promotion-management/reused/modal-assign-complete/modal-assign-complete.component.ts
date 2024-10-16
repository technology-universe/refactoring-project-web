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
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { formatDate } from '@angular/common';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ModalSize } from '@app/shared/enums/modal-size.enum';

@Component({
  selector: 'app-modal-assign-complete',
  templateUrl: './modal-assign-complete.component.html',
  styleUrls: ['./modal-assign-complete.component.scss'],
})
export class PromotionProgramModalAssignCompleteComponent implements OnInit {
  //#region Input, Output

  @ViewChild('ModalAssign') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;

  @Output() onClick = new EventEmitter<object>();

  @Input() size: ModalSize;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  assignDocs: any[] = [];
  assigner: string;
  assignedAt: string;
  assigneeId: string = '00000000-0000-0000-0000-000000000000';
  assignedNote: string = '';
  attachedFiles: any[] = [];
  fileType = 'DenounceLetterFile';
  isLatest: boolean = false;

  title: string = '';
  closeResult: string;
  modalReference: NgbModalRef;

  //#endregion

  //#region Constructor

  constructor(private _modalService: NgbModal) {
    if (!this.size) this.size = ModalSize.MD;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.getUsername();
  }

  //#endregion

  //#region Event

  handleClose($event) {
    this.close();
  }

  handleAssign($event) {
    const files =
      this.attachedFiles?.map((attachedFiles) => ({
        FileName: attachedFiles.fileName,
        Name: attachedFiles.name,
        FileSize: attachedFiles.fileSize.toString(),
        FileType: this.fileType,
        FileURL: attachedFiles.downloadFileURI,
      })) ?? [];

    const data = !this.isLatest
      ? {
          assignDocs: this.assignDocs,
          assigneeId: this.assigneeId,
          assignedAt: this.assignedAt,
          assignedNote: this.assignedNote,
          files: files,
        }
      : {
          documentId: this.assignDocs?.[0]?.documentId,
          assigneeId: this.assigneeId,
          assignedAt: this.assignedAt,
          assignedNote: this.assignedNote,
          files: files,
        };
    this.onClick.emit(data);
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

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  getUsername() {
    const json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      const userDetail = JSON.parse(
        Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL))
      );

      this.assigner = userDetail.lastName + ' ' + userDetail.firstName;
      this.assignedAt = formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en');
    }
  }

  open(name, assignDocs, isLatest: boolean = false) {
    this.title = name;
    this.assignDocs = assignDocs;
    this.assignedNote = '';
    this.isLatest = isLatest;

    this.modalReference = this._modalService.open(this.modal, {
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
    this.modalReference?.close();
  }

  //#endregion
}
