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
import { AdmstrDocModel, Attachment, fileAttach } from '@app/pages/major-handling/shared/models/document.model';
import { ModalLicenseComponent } from '../../modal/modal-license/modal-license.component';
import { HttpResponse } from '@angular/common/http';

@Component({
  selector: 'info-submitted',
  templateUrl: './info-submitted.component.html',
  styleUrls: ['./info-submitted.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoSubmittedComponent implements OnInit {
  selectedDocumentId: string = '';
  actionFormGroup: FormGroup;
  applicantDetail: any;
  totalAttachment: number;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _listAttachment: Attachment[]=[];
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";
  page: number=1;
  pageSize: number = 5;

  @ViewChild(ModalLicenseComponent) _modalView: ModalLicenseComponent
  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    public datePipe: FormatDatePipe,
  ) {
    this.actionFormGroup = new FormGroup({
      fullName: new FormControl({ value: '', disabled: true }),
      idDocType: new FormControl({ value: '', disabled: true }),
      idNumber: new FormControl({ value: '', disabled: true }),
      placeIssue: new FormControl({ value: '', disabled: true }),
      birthDate: new FormControl({ value: '', disabled: true }),
      // gender: new FormControl({value:'', disabled:true}),
      permanentAddress: new FormControl({ value: '', disabled: true }),
      phoneNumber: new FormControl({ value: '', disabled: true }),
      landline: new FormControl({ value: '', disabled: true }),
      // email: new FormControl({ value: '', disabled: true }),
      issuedDate: new FormControl({ value: '', disabled: true }),
      submissionDate: new FormControl({ value: '', disabled: true }),

    });
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
  }

  ngOnInit(): void {
    this.getApplicantID(this.selectedDocumentId);
    this.getAttachmentID(this.selectedDocumentId, this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }
  changePage($event) {
    this.page = $event as number;
    this.getAttachmentID(this.selectedDocumentId, this.page, this.pageSize, this.sort, this.sortBy, this.searchKey);
  }
  getApplicantID(id) {
    try {
      this.documentService.getApplicantByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.applicantDetail = result.data[0];

          this.actionFormGroup.setValue({
            "fullName": this.applicantDetail?.fullName ? this.applicantDetail?.fullName : "",
            "idDocType": this.applicantDetail?.idDocType.name ? this.applicantDetail?.idDocType.name : "",
            "idNumber": this.applicantDetail?.idDocNumber ? this.applicantDetail?.idDocNumber : "",
            "placeIssue": this.applicantDetail?.idDocIssuedBy ? this.applicantDetail?.idDocIssuedBy : "",
            "birthDate": this.applicantDetail?.birthday ? this.datePipe.transform(this.applicantDetail?.birthday) : "",
            "permanentAddress": this.applicantDetail?.addressPermanent ? this.applicantDetail?.addressPermanent : "",
            "phoneNumber": this.applicantDetail?.phoneNumberMobile ? this.applicantDetail?.phoneNumberMobile : "",
            "landline": this.applicantDetail?.phoneNumberLandline ? this.applicantDetail?.phoneNumberLandline : "",
            "issuedDate": this.applicantDetail?.idDocIssuedDate ? this.datePipe.transform(this.applicantDetail?.idDocIssuedDate) : "",
            "submissionDate": this.applicantDetail?.submissionDate ? this.datePipe.transform(this.applicantDetail?.submissionDate) : "",

          });
          // this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getAttachmentID(id, page, pageSize, sort, sortBy, searchKey) {
    try {
      this.documentService.getAttachmentByID(id, page, pageSize, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          if (data.content) { this._listAttachment = data.content as Attachment[]; }
          this.totalAttachment = data.totalElements;
        
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  // view
  async view(row) {
    //this._modalView.open('ATTACH',row)

    let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.id).toPromise();
    var blobURL = URL.createObjectURL(res.body);
    window.open(blobURL);
  }
  async downLoad(row:fileAttach) {
    //saveAs(row.fileURL, row.document.name);
    
    let res = <HttpResponse<Blob>>await this.documentService.downloadAttachmentByID(row.id).toPromise();
    saveAs(res.body, row.fileName);
  }
}
