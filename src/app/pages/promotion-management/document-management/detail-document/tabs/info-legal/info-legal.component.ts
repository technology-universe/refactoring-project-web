import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '@app/pages/promotion-management/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormatDatePipe } from '@app/pages/promotion-management/shared/services/format-date.pipe';
import {  Attachment, fileAttach } from '@app/pages/promotion-management/shared/models/document.model';
import { ModalLicenseComponent } from '../../modal/modal-license/modal-license.component';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';

@Component({
  selector: 'info-legal',
  templateUrl: './info-legal.component.html',
  styleUrls: ['./info-legal.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoLegalComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
  fileType: string = 'LegalDocument';
  totalAttachment: number;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _listAttachment: Attachment[]=[];

  @ViewChild(ModalLicenseComponent) _modalView: ModalLicenseComponent
  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    public datePipe: FormatDatePipe,
  ) {}

  ngOnInit(): void {
    this.getAttachmentID(this.fileType);
  }
  getAttachmentID(fileType) {
    this.documentService.getAttachmentByFileType(fileType).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._listAttachment = result.data as Attachment[];
        this.totalAttachment = this._listAttachment.length;

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  async view(row) {
    // let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.fileName).toPromise();
    // var blobURL = URL.createObjectURL(res.body);
    // window.open(blobURL);
    const url = this.documentService.generateLegalAttachmentURL(row.fileName);
    this._viewAttachFileModal.open(url);
  }
  async downLoad(row:fileAttach) {
    // let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.fileName).toPromise();
    // saveAs(res.body, row.fileName);
    const url = this.documentService.generateLegalAttachmentURL(row.fileName);
    window.open(url);
  }
}
