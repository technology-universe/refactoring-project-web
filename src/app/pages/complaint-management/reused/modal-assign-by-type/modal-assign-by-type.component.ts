import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ComplainType } from '@app/shared/enums/complain-type.enum';

@Component({
  selector: 'app-modal-assign-by-type',
  templateUrl: './modal-assign-by-type.component.html',
  styleUrls: ['./modal-assign-by-type.component.scss'],
})
export class ComplaintModalAssignByTypeComponent implements OnInit {
  //#region Input, Output

  @ViewChild('ModalAssign') modal: any;
  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;

  @Output() onClick = new EventEmitter<object>();

  @Input() size: ModalSize;

  //#endregion

  //#region Constant

  readonly ComplainType = ComplainType;

  //#endregion

  //#region Variable

  complainLetter: any;
  attachedFiles: any[] = [];
  fileType = 'ComplainLetterFile';
  type: ComplainType;

  title: string = '';
  content: string = '';
  closeResult: string;
  modalReference: NgbModalRef;

  //#endregion

  //#region Constructor

  constructor(private _modalService: NgbModal) {
    if (!this.size) this.size = ModalSize.MD;
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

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

    const data =
      this.type === ComplainType.Confirmed
        ? {
            documentId: this.complainLetter?.id,
            files: files,
          }
        : {
            documentId: this.complainLetter?.id,
          };
    this.onClick.emit({ data: data, type: this.type });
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

  open(title, content, complainLetter, type: ComplainType) {
    this.title = title;
    this.content = content;
    this.complainLetter = complainLetter;
    this.type = type;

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
