import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { docDetail, listStepDoc, listStepDocLog } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '../../../../shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';

@Component({
  selector: 'info-general',
  templateUrl: './info-general.component.html',
  styleUrls: ['./info-general.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoGeneralComponent implements OnInit {
  selectedDocumentId: string = '';
  actionFormGroup: FormGroup;
  documentDetail: docDetail;
  admstrProcedSectorId: string;
  admstrProced: string;
  indexStep: number;
  listStepDoc: listStepDoc[] = [];
  listStepDocLog: listStepDocLog[] = [];


  currentStep: string = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private pipeDate: FormatDatePipe,

  ) {
    this.actionFormGroup = new FormGroup({
      receiptNumber: new FormControl({ value: '', disabled: true }),
      fullName: new FormControl({ value: '', disabled: true }),
      organization: new FormControl({ value: '', disabled: true }),
      type: new FormControl({ value: '', disabled: true }),
      address: new FormControl({ value: '', disabled: true }),
      status: new FormControl({ value: '', disabled: true }),
      otherContent: new FormControl({ value: '', disabled: true }),
      dateReceipt: new FormControl({ value: '', disabled: true }),
      dateReturn: new FormControl({ value: '', disabled: true }),
      dateFinish: new FormControl({ value: '', disabled: true }),
    });
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
  }

  ngOnInit(): void {
    this.getDocumentID(this.selectedDocumentId);

    // this.documentService.documentDetailObservable.subscribe(res => {
    //   if (res != null) {
    //     console.log(res)
    //     this.documentDetail = res;
    //     this.admstrProcedSectorId = this.documentDetail?.admstrProced?.admstrProcedSectorId;
    //     this.admstrProced = this.documentDetail?.admstrProced?.id;
    //     this.actionFormGroup.setValue({
    //       "receiptNumber": this.documentDetail.receiptNumber ? this.documentDetail.receiptNumber : "",
    //       "fullName": this.documentDetail.applicantName ? this.documentDetail.applicantName : "",
    //       "organization": this.documentDetail.orgName ? this.documentDetail.orgName : "",
    //       "type": this.documentDetail.actType.name ? this.documentDetail.actType.name : "",
    //       "address": this.documentDetail.address ? this.documentDetail.address : "",
    //       "status": this.documentDetail.status.name ? this.documentDetail.status.name : "",
    //       "otherContent": "",
    //       "dateReceipt": this.documentDetail.receivedDate ? this.pipeDate.transform(this.documentDetail.receivedDate) : "",
    //       "dateReturn": this.documentDetail.returnedDate ? this.pipeDate.transform(this.documentDetail.returnedDate) : "",
    //       "dateFinish": this.documentDetail.completedDate ? this.pipeDate.transform(this.documentDetail.completedDate) : "",
    //     });
    //   }
    //   if(res==null){
    //     this.documentDetail = null;
    //     this.admstrProcedSectorId = null;
    //     this.admstrProced = null;
    //   }
    // })
    this.getListDocStep();
  }
  suscribe() {
    this.getListDocStep();
  }
  getListDocStep() {
    try {
      this.documentService.getDocsStepByID(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStepDocLog = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.documentDetail = result.data;
          this.admstrProcedSectorId = this.documentDetail?.admstrProced?.admstrProcedSectorId;
          this.admstrProced = this.documentDetail?.admstrProced?.id;
          this.actionFormGroup.setValue({
            "receiptNumber": this.documentDetail.receiptNumber ? this.documentDetail.receiptNumber : "",
            "fullName": this.documentDetail.applicantName ? this.documentDetail.applicantName : "",
            "organization": this.documentDetail.orgName ? this.documentDetail.orgName : "",
            "type": this.documentDetail.actType.name ? this.documentDetail.actType.name : "",
            "address": this.documentDetail.address ? this.documentDetail.address : "",
            "status": this.documentDetail.status.name ? this.documentDetail.status.name : "",
            "otherContent": "",
            "dateReceipt": this.documentDetail.receivedDate ? this.pipeDate.transform(this.documentDetail.receivedDate) : "",
            "dateReturn": this.documentDetail.returnedDate ? this.pipeDate.transform(this.documentDetail.returnedDate) : "",
            "dateFinish": this.documentDetail.completedDate ? this.pipeDate.transform(this.documentDetail.completedDate) : "",
          });
          // this.loadData(this.documentDetail)
          // this.documentService.shareRefesDocumentDetail(true);
          // console.log(this.documentDetail)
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

}
