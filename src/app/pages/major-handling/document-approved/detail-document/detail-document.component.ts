import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { admstrProced, admstrProcedCriteria, admstrProcedSector, docDetail, listStepDoc } from '../../shared/models/document.model';
import { DocumentService } from '../../shared/services/document.service';
import { ModalGraphComponent } from './modal/modal-graph/modal-graph.component';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { PaymentService } from '../../shared/services/payment.service';
import { DatePipe } from '@angular/common';
import { saveAs } from 'file-saver';
import { CookieService } from 'ngx-cookie-service';

@Component({
  selector: 'app-detail-document',
  templateUrl: './detail-document.component.html',
  styleUrls: ['./detail-document.component.scss'],
  providers: [DatePipe]
})
export class DetailDocumentComponent implements OnInit {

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
  showTabPayment: boolean = false;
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

  paymentList: any;
  content: string = '';
  amount: number = 0;
  // amountString: string = '';
  dvcCode: string = '';
  dvcStatus: string = '';
  mcdtCode: string = '';
  mcdtStatus: string = '';
  syncMCDTPBDocStatus: string = '';
  isPaid: boolean = false;
  paymentId: string = '';

  @ViewChild('tabset') tabset;
  @ViewChild(ModalGraphComponent) ViewGraphModal;
  @ViewChild(ModalAssignComponent) ModalAssign;
  @ViewChild(InfoGeneralComponent) infoGeneral;
  moverName: string;
  constructor(
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    public basicService: BasicService,
    private paymentService: PaymentService,
    private datePipe: DatePipe,
    private _cookieService: CookieService
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
      this.activeTab = params.id2;
      this.getAllPayment();
    })
    this.activatedRoute.queryParams.subscribe(data => {
      this.currentTab = data.currentTab ? data.currentTab : "";
    });
    this.activeTab = "payment-info";
  }

  ngOnInit(): void {
    this.getUsername();
    this.checkUrl();
    this.getDocumentID(this.selectedDocumentId);
    this.getListButton();
    this.documentService.refesDocumentDetailObservable.subscribe(res => {
      if (res) {
        this.getDocumentID(this.selectedDocumentId);
      }
    });
    this.activeTab = "payment-info";
  }

  getUsername() {
    let json = this._cookieService.get(CacheConst.USER_DETAIL);
    if (json) {

      let userDetail = JSON.parse(Base64.decode(json));
      this.moverName = userDetail.lastName + ' ' + userDetail.firstName;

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
      currentTab: this.currentTab
    });
  }
  ngAfterViewInit(): void {
    if (!this.activeTab) {
      this.activeTab = "payment-info";

    }
    // this.tabset.select(this.activeTab);
    this.tabset.select('payment-info');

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
    for (let item of data) {
      if (item.styleUI) {
        item.styleUI = JSON.parse(item.styleUI);

      }
    }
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
    if (arr[2] == 'm-document-management') {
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

  getAllPayment() {
    this.paymentService.getAllPayment().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.paymentList = result.data;

        for (let i = 0; i < this.paymentList.length; i++) {
          if (this.paymentList[i].document.id === this.selectedDocumentId) {
            this.showTabPayment = true;
            this.paymentId = this.paymentList[i].id;
            this.content = this.paymentList[i].content;
            this.amount = this.paymentList[i].amount;
            this.dvcCode = this.paymentList[i].dvcCode;
            this.dvcStatus = this.paymentList[i].dvcStatus === 'SUCCESS' ? 'THÀNH CÔNG' : 'THẤT BẠI';
            this.mcdtCode = this.paymentList[i].mcdtCode;
            this.mcdtStatus = this.paymentList[i].mcdtStatus === 'SUCCESS' ? 'THÀNH CÔNG' : 'THẤT BẠI';
            this.isPaid = true;
            if (this.paymentList[i].syncMCDTPBDocStatus) {
              this.syncMCDTPBDocStatus = this.paymentList[i].syncMCDTPBDocStatus.code === 'SUCCESS' ? 'THÀNH CÔNG' : 'THẤT BẠI';
            } else {
              this.syncMCDTPBDocStatus = 'CHƯA THỰC HIỆN ĐỒNG BỘ';
            }
            // this.amountString = '';
            // let arr = this.amount.toString().split('.')[0].split('');
            // let count = 0;
            // for (let i = arr.length - 1; i > -1; i--) {
            //   count++;
            //   if (count % 3 === 0 && i !== 0) {
            //     arr[i] = ',' + arr[i];
            //   }
            // }
            // this.amountString += arr.join('');
            // if (this.amount.toString().split('.')[1]) {
            //   this.amountString = this.amountString + '.' + this.amount.toString().split('.')[1];
            // }
            break;
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      });
  }

  clickSync() {
    if (!this.isPaid) {
      this.toast.warning("Chưa thực hiện thanh toán, không thể đồng bộ.");
      return;
    }
    let date = this.datePipe.transform(new Date(), 'yyyy-MM-dd HH:mm:ss');
    let data = {
      document: {
        id: this.selectedDocumentId
      },
      amount: this.amount ? this.amount : 0,
      result: "PAID",
      content: this.content ? this.content : '',
      paymentDate: date,
      createdAt: date,
      updatedAt: date,
      channel: ""
    }
    data["id"] = this.paymentId;
    this.paymentService.syncPayment(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message);
        this.getAllPayment();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      });
  }

  isValidCurrency(amount) {
    return !isNaN(Number(amount));
  }
}
