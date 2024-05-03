import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import {  Attachment, fileAttach } from '@app/pages/major-handling/shared/models/document.model';
import { ModalLicenseComponent } from '../../modal/modal-license/modal-license.component';
import { HttpResponse } from '@angular/common/http';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';

@Component({
  selector: 'info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoSubmittedComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
  selectedDocumentId: string = '';
  actionFormGroup: FormGroup;
  applicantDetail: any;
  totalAttachment: number;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _listAttachment: Attachment[]=[];
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "code";
  page: number=1;
  pageSize: number = 10;
  complainantMembers: any[] = [];
  attachedFiles: any[] = [];

  @ViewChild(ModalLicenseComponent) _modalView: ModalLicenseComponent
  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public _authService: AuthService,
    public _toastrService: ToastrService,
    public translate: TranslateService,
    public datePipe: FormatDatePipe,
    private _complaintService: ComplaintService
  ) {
    this.actionFormGroup = new FormGroup({
      fullName: new FormControl({ value: '', disabled: true }),
      idDocType: new FormControl({ value: '', disabled: true }),
      idNumber: new FormControl({ value: '', disabled: true }),
      placeIssue: new FormControl({ value: '', disabled: true }),
      birthDate: new FormControl({ value: '', disabled: true }),
      permanentAddress: new FormControl({ value: '', disabled: true }),
      phoneNumber: new FormControl({ value: '', disabled: true }),
      landline: new FormControl({ value: '', disabled: true }),
      issuedDate: new FormControl({ value: '', disabled: true }),
      submissionDate: new FormControl({ value: '', disabled: true }),

    });
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
  }

  ngOnInit(): void {
    this._getComplainLetter(this.selectedDocumentId);
    // this.getApplicantID(this.selectedDocumentId);
    // this.getAttachmentID(this.selectedDocumentId, this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }
  changePage($event) {
    this.page = $event as number;
    this._getComplainLetter(this.selectedDocumentId);
    // this.getAttachmentID(this.selectedDocumentId, this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }
  getApplicantID(id) {
    this.documentService.getApplicantByID(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.applicantDetail = result.data[0];

        this.actionFormGroup.setValue({
          "fullName": this.applicantDetail?.fullName ? this.applicantDetail?.fullName : "",
          "idDocType": this.applicantDetail?.idDocType?.name ? this.applicantDetail?.idDocType?.name : "",
          "idNumber": this.applicantDetail?.idDocNumber ? this.applicantDetail?.idDocNumber : "",
          "placeIssue": this.applicantDetail?.idDocIssuedBy ? this.applicantDetail?.idDocIssuedBy : "",
          "birthDate": this.applicantDetail?.birthday ? this.datePipe.transform(this.applicantDetail?.birthday) : "",
          "permanentAddress": this.applicantDetail?.addressPermanent ? this.applicantDetail?.addressPermanent : "",
          "phoneNumber": this.applicantDetail?.phoneNumberMobile ? this.applicantDetail?.phoneNumberMobile : "",
          "landline": this.applicantDetail?.phoneNumberLandline ? this.applicantDetail?.phoneNumberLandline : "",
          "issuedDate": this.applicantDetail?.idDocIssuedDate ? this.datePipe.transform(this.applicantDetail?.idDocIssuedDate) : "",
          "submissionDate": this.applicantDetail?.submissionDate ? this.datePipe.transform(this.applicantDetail?.submissionDate) : "",
        });
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    }, error => {
      this._toastrService.error(error.message);
    })
  }

  getAttachmentID(id, page, pageSize, sort, sortBy, searchKey) {
    this.documentService.getAttachmentByID(id, page, pageSize, sort, sortBy, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        if (data.content) { this._listAttachment = data.content as Attachment[]; }
        this.totalAttachment = data.totalElements;
      
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastrService.error(result.message);
      }
    }, error => {
      this._toastrService.error(error.message);
    })
  }
  async view(row) {
    // let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.fileName).toPromise();
    // var blobURL = URL.createObjectURL(res.body);
    // window.open(blobURL);
    const url = this.documentService.generateAttachmentURL(row.fileName);
    this._viewAttachFileModal.open(url);
  }
  async downLoad(row:fileAttach) {
    // let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.fileName).toPromise();
    // saveAs(res.body, row.fileName);    
    const url = this.documentService.generateAttachmentURL(row.fileName);
    window.open(url);
  }

  private _getComplainLetter(id) {
    this._complaintService.getComplainLetter(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.complainantMembers = data?.complainantMembers ?? [];
          this.attachedFiles = data?.files ?? [];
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
}
