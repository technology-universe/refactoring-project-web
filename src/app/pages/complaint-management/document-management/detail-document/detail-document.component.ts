import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ChangeURLModel,
} from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalGraphComponent } from './modal/modal-graph/modal-graph.component';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { formatDate } from '@angular/common';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { saveAs } from 'file-saver';
import {
  Assign,
  admstrProced,
  admstrProcedCriteria,
  admstrProcedSector,
  assignDocs,
  docDetail,
  listStepDoc,
} from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { DocAssignService } from '@app/pages/major-handling/business-process/doc-assign/reused/service/service-doc-assign.service';
import { ComplaintModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss'],
})
export class DetailDocumentComponent implements OnInit {
  //#region Input, Output

  @ViewChild('tabset') tabset;
  @ViewChild(ModalGraphComponent) ViewGraphModal;
  @ViewChild(ComplaintModalAssignComponent) ModalAssign;
  @ViewChild(InfoGeneralComponent) infoGeneral;
  @ViewChild(ConfirmModalComponent) rejectModal;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  pageSubTitle: string = '';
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

  isShowStepHandling: boolean = false;

  // Delete Modal
  public titleConfirm: string;
  public subTitle: string;
  public modalType: string;

  processingStepStatus: any;
  stepStatusId: string;
  stepStatusName: string;
  isDisabledStepStatusButton: boolean;
  classStepStatusButton: string = 'btn btn-success mb-2 btn-status';
  moverName: string;

  //#endregion

  //#region Constructor

  constructor(
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    public basicService: BasicService,
    public docAssignServie: DocAssignService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      const pageTitle = params.page?.replaceAll('-', '_');
      this.pageSubTitle = `complaint_management-${pageTitle}-page-title`;
      this.selectedDocumentId = params.id;
      this.activeTab = params.id2;
    });
    this.activatedRoute.queryParams.subscribe((data) => {
      this.currentTab = data.currentTab ? data.currentTab : '';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.setProcessingStepStatusValue();
    this.getUsername();
    this.checkUrl();
    this.getDocumentID(this.selectedDocumentId);
    this.getListButton();
    this.documentService.refesDocumentDetailObservable.subscribe((res) => {
      if (res == true) {
        this.getDocumentID(this.selectedDocumentId);
      }
    });
  }

  ngAfterViewInit(): void {
    if (!this.activeTab) {
      this.activeTab = 'general-information';
    }
    this.tabset.select(this.activeTab);
  }

  //#endregion

  //#region Event

  changeTab($event) {
    this.activeTab = $event.nextId;
    if (this.activeTab != 'document-handle') {
      this.currentTab = '';
      this.changeUrl();
    }
    this.routerService.navigate(
      [this.baseUrl, this.selectedDocumentId, this.activeTab],
      {
        queryParams: {
          currentTab: this.currentTab,
        },
      }
    );
  }

  backParent() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    let urlNew = `/${arr[1]}/${arr[2]}`;
    this.routerService.navigate([urlNew], {});
  }

  actionDoc(id, item) {
    let title = item?.name;
    let documentIdList = [this.selectedDocumentId];
    this.ModalAssign.open(title, documentIdList, item);
  }

  openGraph() {
    this.ViewGraphModal.open(this.data);
  }

  createAssignDocs(element) {
    let lst = [];
    let assignDoc: assignDocs = {
      documentId: element,
      nextProcStepLinkId: this.guidEmpty,
    };
    lst.push(assignDoc);
    return lst;
  }

  excecuteReject(data) {
    this.titleConfirm = 'document-reject-title';
    this.subTitle = 'document-reject-confirm';
    this.modalType = 'reject';
    this.rejectModal.open(data);
  }

  rejectDoc() {
    let docIds = [];
    docIds.push(this.selectedDocumentId);
    this.excecuteReject(docIds);
  }

  //#endregion

  //#region Data

  saveAssign(data) {
    this.documentService.AssignDoc(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.processingStepStatus && !this.isDisabledStepStatusButton) {
            // nếu không phải trạng thái: Đang xử lý
            this.setStepStatus();
          }
          if (result.data.totalElements == 1) {
            this.toast.success(result.data.data[0].message);
          } else this.toast.success(result.message);
          this.ModalAssign.close();
          this.backParent();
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
    this.documentService.getDocsByID(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.documentDetail = result.data;
          this.admstrProcedSectorId =
            this.documentDetail.admstrProced.admstrProcedSectorId;
          this.admstrProced = this.documentDetail.admstrProced;
          this.title =
            this.documentDetail?.code + ' - ' + this.documentDetail?.name;
          this.resultDoc = this.documentDetail?.result;
          this.getAdmstrProcedSectorById(this.admstrProcedSectorId);
          if (this.documentDetail.currProcStep) {
            this.currentStep = this.documentDetail.currProcStep.id;
          }
          this.getProcStepDocumentID();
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

  getAdmstrProcedSectorById(id) {
    this.documentService.getAdmstrProcedSectorById(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admstrProcedSector = result.data;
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

  getListButton() {
    this.documentService.getButtonDocs(this.selectedDocumentId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        let processStatusExsist = result.data[0]?.processStatus?.code;
        let processingStepStatusCode = processStatusExsist
          ? parseInt(processStatusExsist)
          : null;
        if (result.code == 0) {
          if (result?.data[0]?.assignee?.firstName) {
            this.assignee =
              result?.data[0]?.assignee?.lastName +
              ' ' +
              result?.data[0]?.assignee?.firstName;
          }
          if (result.data[0]?.nextProcStepLinks) {
            this.buttonRender = result.data[0]?.nextProcStepLinks;
            for (let item of this.buttonRender) {
              if (item.styleUI) {
                item.styleUI = JSON.parse(item.styleUI);
              }
              //TODO:status-btn
              // const submitButtonList = ['Trình Lãnh Đạo Phòng', 'Trình Ban Giám Đốc', 'Chuyển trả'];
              // let submitButtonItem = submitButtonList.find((nameButton) => nameButton === item.name);
              // if (submitButtonItem) { // (*) button Trình lãnh đạo
              //   item.isDisabled = (processingStepStatusCode === 0) ? true : false;
              // } else {
              //   item.isDisabled = false;
              // }
            }
          }
          if (this.processingStepStatus) {
            this.stepStatusId = result.data[0].id;
            this.stepStatusName =
              this.processingStepStatus[processingStepStatusCode];
            this.isDisabledStepStatusButton =
              processingStepStatusCode === 1 ? true : false; // (*) // button Trạng thái
            this.classStepStatusButton =
              processingStepStatusCode === 0
                ? 'btn btn-danger mb-2 btn-status'
                : 'btn btn-success mb-2 btn-status';
            // (*) disable Trình lãnh đạo phòng button.
          } else {
            this.isDisabledStepStatusButton = false;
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

  getProcStepDocumentID() {
    this.documentService
      .getProcStepByID(this.admstrProced.id, this.admstrProcedSectorId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listStepDoc = result.data;
            this.listStepDoc.sort(function (a, b) {
              return a?.baseStep?.seqNum - b?.baseStep?.seqNum;
            });
            this.getProcStepDocumentLinkID();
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

  getProcStepDocumentLinkID() {
    this.documentService
      .getProcStepLinkByID(this.admstrProced.id, this.admstrProcedSectorId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.linkProcStep = result.data;
            this.data = {
              node: this.listStepDoc,
              currentStep: this.currentStep,
              link: this.linkProcStep,
            };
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

  setStepStatus() {
    this.documentService
      .setProcessStatusDocsStepById(this.stepStatusId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.stepStatusName =
              this.processingStepStatus[result.data.processStatus.code];
            this.toast.success('Trạng thái đã được cập nhật.');
            this.getListButton();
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

  submit(idLst) {
    let data: Assign = {
      assignDocs: this.createAssignDocs(this.selectedDocumentId),
      assigneeId: this.guidEmpty,
      assignedAt: formatDate(new Date(), 'YYYY-MM-dd HH:mm:ss', 'en'),
      assignedNote: 'Không giải quyết',
    };

    this.documentService.AssignDoc(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this.toast.success(result.data.data[0].message);
          } else this.toast.success(result.message);
          this.rejectModal.close();
          this.backParent();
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

  downloadCriterial() {
    this.documentService.downloadCriterial(this.selectedDocumentId).subscribe(
      (res) => {
        saveAs(
          res,
          'PBDocument-Ctriterial-' + new Date().toISOString().slice(0, 10)
        );
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  setProcessingStepStatusValue() {
    let baseStepCode = this.routerService.url.split('/')[2];
    if (baseStepCode == 'doc-handle') {
      this.processingStepStatus = {
        0: 'Chưa xử lý',
        1: 'Đang xử lý',
      };
    }
    if (baseStepCode == 'doc-check') {
      this.processingStepStatus = {
        0: 'Chưa kiểm tra',
        1: 'Đang kiểm tra',
      };
    }
    if (baseStepCode == 'doc-approve') {
      this.processingStepStatus = {
        0: 'Chưa phê duyệt',
        1: 'Đang phê duyệt',
      };
    }
  }

  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(
        Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL))
      );
      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;
    } else {
    }
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "currentTab",
    //   value: this.currentTab
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.basicService.setParamsURL({
      currentTab: this.currentTab,
    });
  }

  back() {
    window.history.back();
  }

  checkUrl() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    this.baseUrl = `/${arr[1]}/${arr[2]}`;
    if (arr[2] == 'm-document-management') {
      this.showTab = false;
    } else {
      this.showTab = true;
    }
    if (arr[2] !== 'doc-assign') {
      this.isShowStepHandling = true;
    }
  }

  //#endregion
}
