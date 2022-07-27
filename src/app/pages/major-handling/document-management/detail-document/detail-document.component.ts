import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { admstrProced, admstrProcedCriteria, admstrProcedSector, Assign, assignDocs, docDetail, listStepDoc } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { ModalGraphComponent } from './modal/modal-graph/modal-graph.component';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { formatDate } from '@angular/common';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

enum AttachmentType {
  Processing = "PROCESSATTACH",
  Signature = "CERTATTACH"
}
@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss']
})
export class DetailDocumentComponent implements OnInit {
  docFileType: string = "InspectionDoc";

  @ViewChild('fileProcessingModal') _uploadFileProcessingModal: FileUploadModalComponent;
  modalTitleProcessing: string = "Tải tập tin văn bản đính kèm";
  fileInfoUploadedProcessing: FilesUploadModel[] = [];

  @ViewChild('fileSignatureModal') _uploadFileSignatureModal: FileUploadModalComponent;
  modalTitleSignature: string = "Tải tập tin văn bản kí tay";
  fileInfoUploadedSignature: FilesUploadModel[] = [];

  activeTab: string;
  baseUrl: string;
  selectedDocumentId: string;
  documentDetail: docDetail;
  admstrProcedSectorId: string;
  currentStep: string;
  admstrProcedSector: admstrProcedSector;
  admstrProced: admstrProced;
  assignee: string;
  showTab: boolean = false;
  node: any = null;
  link: any = null;
  data: any = null;
  buttonRender: any;
  title: string;
  linkProcStep: any = null;
  currentTab: string;
  listStepDoc: listStepDoc[] = [];
  resultDoc: any = null;
  listCriteria: admstrProcedCriteria[] = [];
  guidEmpty: string = '00000000-0000-0000-0000-000000000000';
  // Delete Modal
  public titleConfirm: string;
  public subTitle: string;
  public modalType: string;


  @ViewChild('tabset') tabset;
  @ViewChild(ModalGraphComponent) ViewGraphModal;
  @ViewChild(ModalAssignComponent) ModalAssign;
  @ViewChild(InfoGeneralComponent) infoGeneral;
  @ViewChild(ConfirmModalComponent) rejectModal;
  moverName: string;
  constructor(
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    public basicService: BasicService,

  ) {
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
      this.activeTab = params.id2;

    })
    this.activatedRoute.queryParams.subscribe(data => {
      this.currentTab = data.currentTab ? data.currentTab : "";
    })
  }

  ngOnInit(): void {

    this.getUsername();
    this.checkUrl();
    this.getDocumentID(this.selectedDocumentId);
    this.getListButton();
    this.documentService.refesDocumentDetailObservable.subscribe(res => {
      if (res == true) {
        this.getDocumentID(this.selectedDocumentId);
      }
    })
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {

      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));
      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;

    } else {
    }
  }
  changeUrl() {

    let currentUrl = window.location.pathname;
    let data = [{
      key: "currentTab",
      value: this.currentTab
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  ngAfterViewInit(): void {
    if (!this.activeTab) {
      this.activeTab = "general-information";

    }
    this.tabset.select(this.activeTab);
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    if (this.activeTab != 'document-handle') {
      this.currentTab = '';
      this.changeUrl();
    }
    this.routerService.navigate([this.baseUrl, this.selectedDocumentId, this.activeTab], {
      queryParams: {
        "currentTab": this.currentTab
      }
    });
  }
  saveAssign(data) {
    this.documentService.AssignDoc(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result.data.totalElements == 1) {
          this.toast.success(result.data.data[0].message);
        }
        else this.toast.success(result.message);
        this.ModalAssign.close();
        this.backParent();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      })
  }
  backParent() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    let urlNew = `/${arr[1]}/${arr[2]}`
    this.routerService.navigate([urlNew], {});
  }
  getDocumentID(id) {
    this.documentService.getDocsByID(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.documentDetail = result.data;
        this.admstrProcedSectorId = this.documentDetail.admstrProced.admstrProcedSectorId;
        this.admstrProced = this.documentDetail.admstrProced;
        this.title = this.documentDetail?.code + ' - ' + this.documentDetail?.name;
        this.resultDoc = this.documentDetail?.result;
        this.getAdmstrProcedSectorById(this.admstrProcedSectorId);
        if (this.documentDetail.currProcStep) {
          this.currentStep = this.documentDetail.currProcStep.id;
        }
        this.getProcStepDocumentID();
        this.loadAttachFileByDocCode(this.documentDetail.code);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getAdmstrProcedSectorById(id) {
    this.documentService.getAdmstrProcedSectorById(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.admstrProcedSector = result.data;

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getListButton() {
    this.documentService.getButtonDocs(this.selectedDocumentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result?.data[0]?.assignee?.firstName) {
          this.assignee = result?.data[0]?.assignee?.lastName + ' ' + result?.data[0]?.assignee?.firstName;
        }
        if (result.data[0]?.nextProcStepLinks) {
          this.buttonRender = result.data[0]?.nextProcStepLinks;
          this.getStyle(this.buttonRender)
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  getStyle(data) {
    console.log(data);
    for (let item of data) {
      if (item.styleUI) {
        item.styleUI = JSON.parse(item.styleUI);

      }
    }
  }

  loadAttachFileByDocCode(documentCode) {
    this.documentService.getListScanDocumentFile(documentCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let createUploadModel = (item) => {
          return {
            downloadFileURI: item.fileURL,
            fileName: item.fileName,
            name: item.name,
            type: item.fileType,
            fileSize: item.fileSize,
          }
        };
        this.fileInfoUploadedProcessing = [];
        this.fileInfoUploadedSignature = [];
        for (let item of result.data) {
          if (item.attachmentType.code === AttachmentType.Processing) {
            this.fileInfoUploadedProcessing.push(createUploadModel(item));
          }
          if (item.attachmentType.code === AttachmentType.Signature) {
            this.fileInfoUploadedSignature.push(createUploadModel(item));
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  updateProcessingURL($event) {
    this.fileInfoUploadedProcessing = [...$event];
    this.uploadFileDocumentByCode(this.fileInfoUploadedProcessing, AttachmentType.Processing);
  }

  updateSignatureURL($event) {
    this.fileInfoUploadedSignature = [...$event];
    this.uploadFileDocumentByCode(this.fileInfoUploadedSignature, AttachmentType.Signature);
  }

  uploadFileDocumentByCode(fileList, attachmentCode) {
    let filesUpload = [];
    for (let item of fileList) {
      let itemFile = {
        "documentCode": this.documentDetail.code,
        "documentId": this.documentDetail.id,
        "name": item.name,
        "fileName": item.fileName,
        "fileSize": item.fileSize.toString(),
        "fileType": this.docFileType,
        "fileURL": item.downloadFileURI,
        "attachmentType":{
          "code": attachmentCode,
          "objClass": "DocAttachmentType"
        }
      };
      filesUpload.push(itemFile);
    }
    let urlExtend = `?attachmentTypeCode=${attachmentCode}`;
    this.documentService.uploadScanDocumentFile(filesUpload, this.documentDetail.code, urlExtend).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("document-attach-document-success"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, (error) => {
      this.toast.error(error.message);
    })
  }

  openUploadFileProcessingModal() {
    this._uploadFileProcessingModal.open(this.modalTitleProcessing);
  }

  openUploadFileSignatureModal() {
    this._uploadFileSignatureModal.open(this.modalTitleSignature);
  }

  actionDoc(id, item) {
    let title = item?.name;
    let documentIdList = [this.selectedDocumentId];
    this.ModalAssign.open(title, documentIdList, item);
  }

  getProcStepDocumentID() {
    this.documentService.getProcStepByID(this.admstrProced.id, this.admstrProcedSectorId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listStepDoc = result.data;
        this.listStepDoc.sort(function (a, b) {
          return a?.baseStep?.seqNum - b?.baseStep?.seqNum;
        });
        this.getProcStepDocumentLinkID();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);

    })
  }

  getProcStepDocumentLinkID() {
    this.documentService.getProcStepLinkByID(this.admstrProced.id, this.admstrProcedSectorId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.linkProcStep = result.data;
        this.data = { node: this.listStepDoc, currentStep: this.currentStep, link: this.linkProcStep };

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);

    })
  }

  back() {
    window.history.back();
  }

  openGraph() {
    this.ViewGraphModal.open(this.data)
  }

  checkUrl() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    this.baseUrl = `/${arr[1]}/${arr[2]}`
    if (arr[2] == 'document-management') {
      this.showTab = false;
    }
    else {
      this.showTab = true;
    }
  }

  downloadCriterial() {
    this.documentService.downloadCriterial(this.selectedDocumentId).subscribe(res => {
      saveAs(res, "PBDocument-Ctriterial-" + new Date().toISOString().slice(0, 10));
    }, error => {
      this.toast.error(error.message);
    });
  }

  createAssignDocs(element) {
    let lst = [];

    let assignDoc: assignDocs = {
      documentId: element,
      nextProcStepLinkId: this.guidEmpty,
    }
    lst.push(assignDoc);


    return lst;
  }

  excecuteReject(data) {
    this.titleConfirm = "document-reject-title";
    this.subTitle = "document-reject-confirm";
    this.modalType = "reject";
    this.rejectModal.open(data);
  }


  submit(idLst) {

    let data: Assign = {
      assignDocs: this.createAssignDocs(this.selectedDocumentId),
      assigneeId: this.guidEmpty,
      assignedAt: formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en'),
      assignedNote: "Không giải quyết",
    }

    this.documentService.AssignDoc(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (result.data.totalElements == 1) {
          this.toast.success(result.data.data[0].message);
        }
        else this.toast.success(result.message);
        this.rejectModal.close();
        this.backParent();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      })

  }


  rejectDoc() {

    let docIds = [];
    docIds.push(this.selectedDocumentId);
    this.excecuteReject(docIds);





  }
}
