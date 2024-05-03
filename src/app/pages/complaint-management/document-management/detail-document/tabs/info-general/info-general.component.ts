import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { docDetail, listStepDoc, listStepDocLog } from '@app/pages/major-handling/shared/models/document.model';
import { TranslateService } from '@ngx-translate/core';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { saveAs } from 'file-saver';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ComplaintService } from '@app/core/services/complaint/complaint.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'info-general',
  templateUrl: './info-general.component.html',
  styleUrls: ['./info-general.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoGeneralComponent implements OnInit {
  @Input() complainLetterId: string;
  @Input() set documentDetail(value: docDetail) {
    this.admstrProcedSectorId = value?.admstrProced?.admstrProcedSectorId;
    this.admstrProced = value?.admstrProced?.id;
    this.actionFormGroup.setValue({
      "receiptNumber": value?.receiptNumber ?? "",
      "fullName": value?.applicantName ?? "",
      "organization": value?.orgName ?? "",
      "type": value?.actType?.name ?? "",
      "address": value?.address ?? "",
      "status": value?.status?.name ?? "",
      "otherContent": "",
      "dateReceipt": value?.receivedDate ? this.pipeDate.transform(value?.receivedDate) : "",
      "dateReturn": value?.returnedDate ? this.pipeDate.transform(value?.returnedDate) : "",
      "dateFinish": value?.completedDate ? this.pipeDate.transform(value?.completedDate) : "",
      "formSubmit": value?.formOfSubm?.name ?? ""
    });
  }
  selectedDocumentId: string = '';
  actionFormGroup: FormGroup;
  admstrProcedSectorId: string;
  admstrProced: string;
  indexStep: number;
  listStepDoc: listStepDoc[] = [];
  listStepDocLog: listStepDocLog[] = [];
  objClassCode: string = 'ComplainLetter';
  objFields: any[] = [];
  showingData: any;

  currentStep: string = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private pipeDate: FormatDatePipe,
    private _complaintService: ComplaintService,
    private _layerListService: LayerListService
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
      formSubmit: new FormControl({ value: '', disabled: true })
    });
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
    })
  }

  ngOnInit(): void {
    this._getObjField();
    // this.getListDocStep();
  }
  suscribe() {
    // this.getListDocStep();
  }
  getListDocStep() {
    this.documentService.getDocsStepByID(this.selectedDocumentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listStepDocLog = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this.getDocumentID(this.selectedDocumentId);
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }
  getDocumentID(id) {
    this._complaintService.getComplainLetter(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          // this.documentDetail = result.data;
          // this.admstrProcedSectorId = this.documentDetail?.admstrProced?.admstrProcedSectorId;
          // this.admstrProced = this.documentDetail?.admstrProced?.id;
          // this.actionFormGroup.setValue({
          //   "receiptNumber": this.documentDetail.receiptNumber ? this.documentDetail.receiptNumber : "",
          //   "fullName": this.documentDetail.applicantName ? this.documentDetail.applicantName : "",
          //   "organization": this.documentDetail.orgName ? this.documentDetail.orgName : "",
          //   "type": this.documentDetail.actType.name ? this.documentDetail.actType.name : "",
          //   "address": this.documentDetail.address ? this.documentDetail.address : "",
          //   "status": this.documentDetail.status.name ? this.documentDetail.status.name : "",
          //   "otherContent": "",
          //   "dateReceipt": this.documentDetail.receivedDate ? this.pipeDate.transform(this.documentDetail.receivedDate) : "",
          //   "dateReturn": this.documentDetail.returnedDate ? this.pipeDate.transform(this.documentDetail.returnedDate) : "",
          //   "dateFinish": this.documentDetail.completedDate ? this.pipeDate.transform(this.documentDetail.completedDate) : "",
          //   "formSubmit": this.documentDetail.formOfSubm ? this.documentDetail.formOfSubm.name : ""
          // });
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    // this.documentService.getDocsByID(id).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.documentDetail = result.data;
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
    //       "formSubmit": this.documentDetail.formOfSubm ? this.documentDetail.formOfSubm.name : ""
    //     });
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  exportExcelProcessingStatus() {
    // this.documentService.exportExcelProcessingStatus(this.selectedDocumentId).subscribe((blob) => {
    //   saveAs(blob, "PBDocProcStep_" + new Date().toISOString().slice(0, 10));
    // }, (error) => {
    //   this.toast.error(error.message);
    // })
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.View);
  }

  toLowerFirstLetter(code) {
    return Basic.lowercaseFirstLetter(code);
  }
}
