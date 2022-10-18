import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { AdmstrDocModel } from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '../shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ModalPaymentComponent } from './modal-payment/modal-payment.component';
import { PaymentService } from '../shared/services/payment.service';
import { DatePipe } from '@angular/common';
import { ReportService } from '@app/pages/statistic/shared/services/report.service'
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";

@Component({
  selector: 'app-document-approved',
  templateUrl: './document-approved.component.html',
  styleUrls: ['./document-approved.component.scss'],
  animations: [
    trigger('enterExitRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(200px)' }),
        animate(
          '500ms ease-in',
          style({ opacity: 1, transform: 'translateX(0)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '500ms ease-in',
          style({ opacity: 0, transform: 'translateX(200px)' })
        ),
      ]),
    ]),
  ],
  providers: [DatePipe, ReportService]
})
export class DocumentApprovedComponent implements OnInit {
  @ViewChild(ModalPaymentComponent) ModalPayment;
  @ViewChild('selectboxId') _selectbox: SelectboxWSearchComponent;
  isShowLoading: boolean = false;
  _listDocs: AdmstrDocModel[] = [];
  listDocs: AdmstrDocModel[] = [];
  newData: any[] = [];
  totalDocs: number = 0;
  objectData = [];
  page: number = 1;
  pageSize: number = 5;
  layerFields: any[] = [];
  searchKey: string = "";
  url: string = "";
  sort: string = "asc";
  sortBy: string = "code";

  indexDoc: number = 1;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  showOrHiden: boolean = false;
  dataHeader: any;
  paymentRowId: any;
  paymentId: any;
  paymentList: any;
  payment: any;

  titleStatictis: any[] = [{ code: '3', value: 24, name: 'Đã xử lý trước hạn' }, { code: '4', value: 1, name: 'Đã xử lý đúng hạn' }, { code: '5', value: 151, name: 'Đã xử lý trễ hạn' }];
  titleStatictisId: any;
  titleCombo: string = '';
  selectedFilter: any;

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    private paymentService: PaymentService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    private datePipe: DatePipe,
    private reportService: ReportService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.getLayerFields("PBDocument", "");
    this.getAllPayment();
  }

  ngAfterViewInit() {
    this._selectbox.selectedRow({
      code: "",
      value: "",
      name: "Tất cả"
    });
  }

  submitUpdateDoc(event) {

  }

  getLayerFields(layerCode, layerSubCode) {
    this.documentService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {

        this.layerFields = result.data as LayerFieldsModel[];
        this.url = this.url.replace('&statuses=3,4,5', '');
        this.url = this.url.replace('&statuses=3', '');
        this.url = this.url.replace('&statuses=4', '');
        this.url = this.url.replace('&statuses=5', '');
        if (this.selectedFilter) {
          if (this.selectedFilter.code === '') {
            this.url = this.url + '&statuses=3,4,5';
          } else {
            this.url = this.url + '&statuses=' + this.selectedFilter.code;
          }
        }
        this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  changeIndex() {
    if (this.page != 1) {
      this.indexDoc = (this.pageSize * (this.page - 1)) + 1;
    }
    else {
      this.indexDoc = 1;
    }
  }
  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "page",
    //   value: this.page
    // }, {
    //   key: "sort",
    //   value: this.sort
    // }, {
    //   key: "sortBy",
    //   value: this.sortBy
    // }, {
    //   key: "searchKey",
    //   value: this.searchKey
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        sort: this.sort,
        sortBy: this.sortBy,
        searchKey: this.searchKey
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }
  submitSearch(e) {
    let url = this.documentService.checkDataCallApiRecordPBDoc(e);
    this.url = url;
    this.page = 1;
    this.url = this.url.replace('&statuses=3,4,5', '');
    this.url = this.url.replace('&statuses=3', '');
    this.url = this.url.replace('&statuses=4', '');
    this.url = this.url.replace('&statuses=5', '');
    if (this.selectedFilter) {
      if (this.selectedFilter.code === '') {
        this.url = this.url + '&statuses=3,4,5';
      } else {
        this.url = this.url + '&statuses=' + this.selectedFilter.code;
      }
    }
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }

  loadData(pageSize: number, page: number, sort: string, sortBy: string, searchKey: string, url: string) {
    this.isShowLoading = true;
    this.documentService.listPagingAdmstrDocs(pageSize, page, sort, sortBy, searchKey, url).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.changeUrl();
        if (data.content) { this._listDocs = data.content as AdmstrDocModel[]; }
        this.totalDocs = data.totalElements;
        this.getData();
        this.changeIndex();

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  changePage($event) {
    this.page = $event as number;
    this.changeIndex();
    this.url = this.url.replace('&statuses=3,4,5', '');
    this.url = this.url.replace('&statuses=3', '');
    this.url = this.url.replace('&statuses=4', '');
    this.url = this.url.replace('&statuses=5', '');
    if (this.selectedFilter) {
      if (this.selectedFilter.code === '') {
        this.url = this.url + '&statuses=3,4,5';
      } else {
        this.url = this.url + '&statuses=' + this.selectedFilter.code;
      }
    }
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.url = this.url.replace('&statuses=3,4,5', '');
    this.url = this.url.replace('&statuses=3', '');
    this.url = this.url.replace('&statuses=4', '');
    this.url = this.url.replace('&statuses=5', '');
    if (this.selectedFilter) {
      if (this.selectedFilter.code === '') {
        this.url = this.url + '&statuses=3,4,5';
      } else {
        this.url = this.url + '&statuses=' + this.selectedFilter.code;
      }
    }
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }

  selectCert(id, idx) {
    this.routerService.navigate(['major-handling/document-approved', id, 'general-information']);
  }

  getData() {
    this.newData = [];
    this.objectData = [];
    if (this._listDocs.length > 0) {
      const valueToRemove = ["id", "objectId", "code", "reprName", "email", "createdAt", "statusUpdAt", "updatedAt", "district", "ward", "DocApplicantId", "CurrDocProcStepId", "PrevProcStep"];
      const dateFormat = ["receivedDate", , "returnedDate", "completedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      }
      this.layerFields.forEach(item => this.objectData.push(item.name));
      for (let i = 0; i < this._listDocs.length; i++) {
        let objectData = Object.keys(this._listDocs[i]);
        let _dataDetail = {};
        for (let key of objectData) {
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this._listDocs[i][key];
          let a = dateFormat.filter(item => item.toLowerCase() == key.toLowerCase())
          if (a.length > 0) {
            this._listDocs[i][key] = this.FormatDateToDDMMYYY(this._listDocs[i][key])
          }
          if (obj instanceof Object) {
            this._listDocs[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this._listDocs[i][key];

          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this._listDocs[i][key];
          }
        }
        this.newData.push(_dataDetail);

      }

      this.listDocs = this.newData;
    }


  }

  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }

  async getAllPayment() {
    await this.paymentService.getAllPayment().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.paymentList = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      });
  }

  async checkPayment(rowid) {
    await this.paymentService.getAllPayment().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.paymentList = result.data;

        this.paymentId = '';
        let isPaid = false;
        let content = '';
        let amount = 0;

        for (let i = 0; i < this.paymentList.length; i++) {
          if (this.paymentList[i].document.id === rowid) {
            isPaid = true;
            this.paymentId = this.paymentList[i].id;
            content = this.paymentList[i].content;
            amount = this.paymentList[i].amount;
            this.payment = this.paymentList[i];
            break;
          }
        }
        this.ModalPayment.open("Thanh toán", isPaid, content, amount, this.payment);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      });
  }

  async showPayment(rowid) {
    this.paymentRowId = rowid;
    await this.checkPayment(rowid);
  }

  pay(event) {
    let date = this.datePipe.transform(new Date(), 'yyyy-MM-dd HH:mm:ss');
    let data = {
      document: {
        id: this.paymentRowId
      },
      amount: event.money ? event.money : 0,
      result: "PAID",
      content: event.content ? event.content : '',
      paymentDate: date,
      createdAt: date,
      updatedAt: date,
      channel: ""
    }
    if (event.isSync) {
      data["id"] = this.paymentId;
      this.paymentService.syncPayment(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.ModalPayment.close();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
          this.toast.error(error.message);
        });
    } else {
      if (event.isPaid) {
        data["id"] = this.paymentId;
        this.paymentService.updatePayment(this.paymentId, data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(result.message);
            this.ModalPayment.close();
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        },
          error => {
            this.toast.error(error.message);
          });
      } else {
        this.paymentService.createPayment(data).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // send request payment to update status payment for document
            data["id"] = result.data.id;
            this.paymentService.submitPayment(data).subscribe(rs => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
              } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
              }
            },
              error => {
                this.toast.error(error.message);
              });
            //////////
            this.toast.success(result.message);
            this.ModalPayment.close();
            this.paymentId = result.data.id;
            this.ModalPayment.open("Thanh toán",true, result.data.content, result.data.amount, result.data);
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        },
          error => {
            this.toast.error(error.message);
          });
      }
    }
    this.getAllPayment();
    this.url = this.url.replace('&statuses=3,4,5', '');
    this.url = this.url.replace('&statuses=3', '');
    this.url = this.url.replace('&statuses=4', '');
    this.url = this.url.replace('&statuses=5', '');
    if (this.selectedFilter) {
      if (this.selectedFilter.code === '') {
        this.url = this.url + '&statuses=3,4,5';
      } else {
        this.url = this.url + '&statuses=' + this.selectedFilter.code;
      }
    }
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }

  onSelectTitleStatictis(event) {
    this.selectedFilter = event.data;
    let status = '';
    if (event.data.code === '') {
      status = '3,4,5';
    } else status = event.data.code;
    this.reportService.createStatisticPBDocRecordListPaging(1, 5, "code", "asc", "", "statuses=" + status).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.changeUrl();
        if (data.content) { this._listDocs = data.content as AdmstrDocModel[]; }
        this.totalDocs = data.totalElements;
        this.getData();
        this.changeIndex();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    },
      error => {
        this.toast.error(error.message);
      });
  }
}
