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
  // node: any = null;
  // link: any = null;
  indexStep: number;
  listStepDoc: listStepDoc[] = [];
  listStepDocLog: listStepDocLog[] = [];


  currentStep: string = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // @Input()
  // get data() { return this._data }
  // set data(data: any) {
  //   if (data != null) {
  //     let dataStep = data.node;
  //     dataStep.sort(function (a, b) {
  //       return a.baseStep.seqNum - b.baseStep.seqNum;
  //     });
  //     this.currentStep = data.currentStep;
  //     let current = data.currentStep;
  //     for (let step of dataStep) {
  //       if (step.id === current) this.indexStep = step.baseStep.seqNum;
  //     }
  //     this.listStepDoc = dataStep.filter(item => item.baseStep.seqNum <= this.indexStep);
      
  //   }
  // }

  private _data = null;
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
    this.getListDocStep();
  }
  suscribe(){
    this.getListDocStep();
  }
  // get dateFinish() {
  //   return this.actionFormGroup.get('dateFinish');
  // }
  // get dateReceipt() {
  //   return this.actionFormGroup.get('dateReceipt');
  // }
  // get dateReturn() {
  //   return this.actionFormGroup.get('dateReturn');
  // }
  // get receiptNumber() {
  //   return this.actionFormGroup.get('receiptNumber');
  // }
  // get fullName() {
  //   return this.actionFormGroup.get('fullName');
  // }
  // get organization() {
  //   return this.actionFormGroup.get('organization');
  // }
  // get type() {
  //   return this.actionFormGroup.get('type');
  // }
  // get address() {
  //   return this.actionFormGroup.get('address');
  // }
  // get status() {
  //   return this.actionFormGroup.get('status');
  // }
  // get otherContent() {
  //   return this.actionFormGroup.get('otherContent');
  // }
  getDocumentID(id) {
    try {
      this.documentService.getDocsByID(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {

          this.documentDetail = result.data;
          this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
          this.admstrProced = this.documentDetail.admstrProced.id;
          // console.log(result);
          // if (this.documentDetail.currProcStep) {
          //   this.currentStep = this.documentDetail.currProcStep.name;
          // }

          // console.log(this.documentDetail)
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
  // getListBaseStep() {
  //   try {
  //     this.documentService.listBaseSteps("").subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {

  //         // this.listBaseStepCode = result.data;
  //         // console.log(result);

  //         for (let step of result.data) {
  //           if (step.name === this.currentStep) this.indexStep = step.seqNum;
  //         }
  //         this.listBaseStepCode = result.data.filter(item => item.seqNum <= this.indexStep);
  //         console.log(this.listBaseStepCode);

  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
  //       else this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
  getListDocStep() {
    try {
      this.documentService.getDocsStepByID(this.selectedDocumentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listStepDocLog =result.data;
          // console.log(result.data);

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
  // checkLog(data) {
  //   // let i=0;i<this.listStepDoc.length; i++
  //   for (let stepDoc of this.listStepDoc) {
  //     for (let i = 0; i < data.length; i++) {
  //       if (data[i]?.currProcStep) {
  //         if (data[i].currProcStep.id == stepDoc.id) {
  //           stepDoc.dataLog = data[i];
  //         }
  //       }
  //     }
  //   }
  // }

}
