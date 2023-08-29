import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '../../../../shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { MainService } from '@app/core/services/main/main.service';
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';

enum AttachmentType {
  Processing = "PROCESSATTACH",
  Signature = "CERTATTACH"
}

@Component({
  selector: 'tab-document-infor',
  templateUrl: './tab-document-infor.component.html',
  styleUrls: ['./tab-document-infor.component.scss'],
  providers: [FormatDatePipe]
})
export class TabDocumentInforComponent implements OnInit {
  code: string = "PBDocNumber";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  _notShowingFields: string[] = ["id", "documentid", "createdat", "updatedat"];

  _returnData: object = {};
  showingData: any;

  docFileType: string = "PBDocumentQLVB";
  @ViewChild('fileProcessingModal') _uploadFileProcessingModal: FileUploadModalComponent;
  modalTitleProcessing: string = "Tải tập tin văn bản đính kèm";
  fileUploadedProcessing: FilesUploadModelV2[] = [];
  fileUploadProcessing: File[] = [];

  @ViewChild('fileSignatureModal') _uploadFileSignatureModal: FileUploadModalComponent;
  modalTitleSignature: string = "Tải tập tin văn bản kí tay";
  fileUploadedSignature: FilesUploadModelV2[] = [];
  fileUploadSignature: File[] = [];

  @Input() documentDetail: any;
  documentNumber: any;
  documentIdSelected: string;
  isStatusEnable: string;
  textDocNumber: string;

  constructor(
    public activatedRoute: ActivatedRoute,
    private documentService: DocumentService,
    private planService: PlanService,
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private mainService: MainService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.documentIdSelected = params.id;
    })
  }

  ngOnInit(): void {
    this.getDocumentID(this.documentIdSelected, () => {
      // callback after success
    });
  }

  getDocumentID(id, callbackFn) {
    this.documentService.getDocsByID(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.documentDetail = result.data;
        this.getListDocNumber(this.documentDetail.code, callbackFn);
        this.loadAttachFileByDocCode(this.documentDetail.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getListDocNumber(documentCode, callbackFn) {
    this.documentService.getDocNumberByDocCode(documentCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.documentNumber = result.data[0];
        if (this.documentNumber) {
          this.isCreatePage = false;
        } else {
          this.isCreatePage = true;
        }
        this.loadObjFields(callbackFn);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadObjFields(callbackFn) {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
      (rs) => {
        callbackFn();
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          if (this.isCreatePage) {
            this.showingData = {
              "documentCode": this.documentDetail.code,
              "documentId": this.documentDetail.id,
              "status": { code: "0", name: "Đang tạo lập", objClass: "PBDocNumber" }
            };
            this._returnData = AutoFormProcess.FormatToShowing(
              this.showingData,
              false,
              this.objFields,
              this._notShowingFields
            );
          } else {
            this.getDetailDocNumber(this.documentNumber.id);
          }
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

  getDetailDocNumber(id: string) {
    this.documentService.readDocNumberById(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this.textDocNumber = result.data.docNumber;
        this.isStatusEnable = result.data.status.code;
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Upload File
  loadAttachFileByDocCode(documentCode) {
    this.documentService.getListScanDocumentFile(documentCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let createUploadModel = (item) => {
          return {
            downloadFileURI: item.fileURL,
            fileURL: item.fileURL,
            fileName: item.fileName,
            name: item.name,
            type: item.fileType,
            fileSize: item.fileSize,
          }
        };
        this.fileUploadedProcessing = [];
        this.fileUploadedSignature = [];
        for (let item of result.data) {
          if (item?.attachmentType?.code === AttachmentType.Processing) {
            this.fileUploadedProcessing.push(createUploadModel(item));
          }
          if (item?.attachmentType?.code === AttachmentType.Signature) {
            this.fileUploadedSignature.push(createUploadModel(item));
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  openUploadFileProcessingModal() {
    this._uploadFileProcessingModal.open(this.modalTitleProcessing);
  }

  openUploadFileSignatureModal() {
    this._uploadFileSignatureModal.open(this.modalTitleSignature);
  }

  updateFileProcessing($event) {
    this.fileUploadProcessing = [...$event.fileUpload];
    this.fileUploadedProcessing = [...$event.fileUploaded];

    // //giao nhau
    // const intersect = this.fileUploadProcessing.filter(fu => {
    //   return this.fileUploadedProcessing.some(fud => fud.fileName == fu.name)
    // })
    // // loại bỏ phân giao nhau
    // this.fileUploadProcessing = this.fileUploadProcessing.filter(fu => {
    //   return !intersect.some(its => its.name == fu.name);
    // })
    // // giữ lại các file trùng
    // this.fileUploadedProcessing = this.fileUploadedProcessing.filter(fud => {
    //   return intersect.some(its => its.name == fud.fileName);
    // })
  }

  updateFileSignature($event) {
    this.fileUploadSignature = [...$event.fileUpload];
    this.fileUploadedSignature = [...$event.fileUploaded];

    // //giao nhau
    // const intersect = this.fileUploadSignature.filter(fu => {
    //   return this.fileUploadedSignature.some(fud => fud.fileName == fu.name)
    // })
    // // loại bỏ phân giao nhau
    // this.fileUploadSignature = this.fileUploadSignature.filter(fu => {
    //   return !intersect.some(its => its.name == fu.name);
    // })
    // // giữ lại các file trùng
    // this.fileUploadedSignature = this.fileUploadedSignature.filter(fud => {
    //   return intersect.some(its => its.name == fud.fileName);
    // })
  }

  uploadFileDocumentByCode(fileList, attachmentCode) {
    let fileUploadData = [];
    for (let item of fileList) {
      let itemFile = {
        "documentCode": this.documentDetail.code,
        "documentId": this.documentDetail.id,
        "name": item.name,
        "fileName": item.fileName,
        "fileSize": item.fileSize.toString(),
        "fileType": this.docFileType,
        "fileURL": item.fileURL,
        "attachmentType": {
          "code": attachmentCode,
          "objClass": "DocAttachmentType"
        }
      };
      fileUploadData.push(itemFile);
    }
    let urlExtend = `?attachmentTypeCode=${attachmentCode}`;
    this.documentService.uploadScanDocumentFile(fileUploadData, this.documentDetail.code, urlExtend).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        // this.toast.success(this.translate.instant("document-attach-document-success"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, (error) => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region Auto Form
  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingFields
    );
  }

  //#endregion
  async handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      if (this.fileUploadProcessing.length > 0) {
        const resultProcessing = await this.planService.uploadFile(this.fileUploadProcessing, this.docFileType).toPromise();
        this.fileUploadedProcessing.forEach(fud => {
          if(!fud.fileURL){
            fud.fileURL = resultProcessing['data'].find(rf => rf.name == fud.fileName)?.downloadFileURI;
          }
        })
        this.uploadFileDocumentByCode(this.fileUploadedProcessing, AttachmentType.Processing);
      }
      if(this.fileUploadSignature.length > 0){
        const resultSignature = await this.planService.uploadFile(this.fileUploadSignature, this.docFileType).toPromise();
        this.fileUploadedSignature.forEach(fud => {
          if(!fud.fileURL){
            fud.fileURL = resultSignature['data'].find(rf => rf.name == fud.fileName)?.downloadFileURI;
          }
        })
        this.uploadFileDocumentByCode(this.fileUploadedSignature, AttachmentType.Signature);
      }
      this.submitData();
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(
        this.translate
          .instant("popup-editor-error_required")
          .replace("{fields}", fields)
      );
    }
  }
  submitData() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data["DocumentId"] = this.documentDetail.id;

    if (this.isCreatePage) this.create(data);
    else this.update(this.documentNumber.id, data);
  }

  async submit() {
    await this.handleSubmit();
  }

  create(data) {
    this.documentService.createDocNumber(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.getDocumentID(this.documentIdSelected, () => {
          // callback after success
          this.toast.success(this.translate.instant("global_create_success"));
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data) {
    this.documentService.updateDocNumber(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.getDocumentID(this.documentIdSelected, () => {
          // callback after success
          this.toast.success(this.translate.instant("global_update_success"));
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getDocumentOffice() {
    this.documentService.getDocumentOfficeResult(this.documentDetail.code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.getDocumentID(this.documentIdSelected, () => {
          // callback after success
          this.toast.success(this.translate.instant("document-sending-success"));
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  syncMCDT() {
    this.documentService.getDocumentEgovResult(this.documentDetail.code).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.getDocumentID(this.documentIdSelected, () => {
          // callback after success
          this.toast.success(this.translate.instant("document-sync-egov-success"));
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
