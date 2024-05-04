import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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
  styleUrls: ['./info-submitted.component.scss']
})
export class InfoSubmittedComponent implements OnInit {
  //#region Input, Output

  @ViewChild('attachFileModal') _attachFileModal: FileUploadModalComponent;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  selectedComplainLetterId: string = '';
  fileType = 'ComplainLetterFile';
  showingData: any;
  objFields: any[] = [];
  attachedFiles: any[] = [];
  complainantMembers: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _complaintService: ComplaintService,
    private _authService: AuthService,
    private _toastrService: ToastrService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.selectedComplainLetterId = params.id2;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getComplainLetter(this.selectedComplainLetterId);
  }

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

  private _getComplainLetter(id) {
    this._complaintService.getComplainLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data;

          this.attachedFiles =
            data?.files?.map((attachedFile) => ({
              downloadFileURI: attachedFile.fileURL,
              fileName: attachedFile.fileName,
              name: attachedFile.name,
              type: attachedFile.fileType,
              fileSize: attachedFile.fileSize,
            })) ?? [];

          this.complainantMembers = data?.complainantMembers ?? [];
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.View);
  }

  //#endregion
}
