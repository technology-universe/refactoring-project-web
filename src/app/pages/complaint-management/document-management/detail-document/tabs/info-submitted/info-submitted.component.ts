import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';

@Component({
  selector: 'info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss'],
})
export class InfoSubmittedComponent implements OnInit {
  //#region Input, Output

  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  @Input() complainLetter: any;
  @Input() selectedComplainLetterId: string = '';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleOpenAttachedFilesModal($event) {
    const modalTitle = 'Đính kèm file';
    const title = '';
    const subTitle = '';
    this._attachFileModal.open(modalTitle, title, subTitle);
  }

  handleOpenDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  getComplainAttachFiles() {
    const attachedFiles =
      this.complainLetter?.files?.map((attachedFile) => ({
        downloadFileURI: attachedFile.fileURL,
        fileName: attachedFile.fileName,
        name: attachedFile.name,
        type: attachedFile.fileType,
        fileSize: attachedFile.fileSize,
      })) ?? [];

    return attachedFiles;
  }

  getComplainMembers() {
    return this.complainLetter?.complainantMembers ?? [];
  }

  //#endregion
}
