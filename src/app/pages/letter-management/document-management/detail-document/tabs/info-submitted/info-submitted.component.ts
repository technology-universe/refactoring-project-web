import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss']
})
export class InfoSubmittedComponent implements OnInit {

   //#region Input, Output

   @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
   @ViewChild(ViewAttachFileModalComponent)
   _viewAttachFileModal: ViewAttachFileModalComponent;

   @Input() letter: any;
   @Input() selectedLetterId: string = '';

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

   getLetterAttachFiles() {
     const attachedFiles =
       this.letter?.files?.map((attachedFile) => ({
         downloadFileURI: attachedFile.fileURL,
         fileName: attachedFile.fileName,
         name: attachedFile.name,
         type: attachedFile.fileType,
         fileSize: attachedFile.fileSize,
       })) ?? [];

     return attachedFiles;
   }

   getLetterApplicants() {
     return this.letter?.letterApplicants ?? [];
   }

   //#endregion
 }
