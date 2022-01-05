import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { Base64 } from '@app/core/lib/encode';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { DocAssignService } from '../../business-process/doc-assign/reused/service/service-doc-assign.service';
import { DocumentService } from '../../shared/services/document.service';
import { ModalAssignComponent } from '../modal-assign/modal-assign.component';

@Component({
  selector: 'table-business-process',
  templateUrl: './table-business-process.component.html',
  styleUrls: ['./table-business-process.component.scss']
})
export class TableBusinessProcessComponent implements OnInit {
  baseStepCode: string;
  userId: string;
  stepCode: string;
  currentTab: string = "unassigned";
  _listDocs: any[] = [];
  totalDocs: number = 0;
  page: number;
  pageSize: number = 5;
  searchKey: string = "";
  indexDoc:number=1;
  //sort
  sort: string = "asc";
  sortBy: string = "code";
  isShowLoading: boolean = false;
  pageDetail: string;
  nameTab1: string;
  nameTab2: string;
  assignee: string;
  @ViewChild(ModalAssignComponent) ModalAssign;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  constructor(
    public authService: AuthService,
    // private bpService: BPService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    public docAssignServie: DocAssignService,
    private documentService: DocumentService,
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.checkUrl();

  }
  checkUrl() {
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    // console.log(arrData)

    // let url = this.routerService.url;
    arrData = arrData.replace('/major-handling/', "");
    this.pageDetail = arrData;
    arrData = arrData.replace('-', "_");
    
    let arr = arrData.split('/');

    this.baseStepCode = arr[0].toUpperCase();
    this.getUsername();
    this.checkTab();
    // console.log(this.baseStepCode)
  }
  checkTab() {
    if (this.baseStepCode == 'DOC_ASSIGN') {
      this.nameTab1 = 'document-assignee';
      this.nameTab2 = 'document-assigner';
      this.assignee = 'document_assigned_person';
    }
    if (this.baseStepCode == 'DOC_HANDLE') {
      this.nameTab1 = 'document-not-process';
      this.nameTab2 = 'document-have-handle';
      this.assignee = 'document--department-leader';

    }
    if (this.baseStepCode == 'DOC_CHECK') {
      this.nameTab1 = 'document-unchecked';
      this.nameTab2 = 'document-checked';
      this.assignee = 'document-directorate';

    }
    if (this.baseStepCode == 'DOC_APPROVE') {
      this.nameTab1 = 'document-not-approved';
      this.nameTab2 = 'document-approved';
      this.assignee = '';
    }
    if (this.baseStepCode == 'DOC_RETURN') {
      this.nameTab1 = 'document-not-return';
      this.nameTab2 = 'document-have-return';
      this.assignee = '';
    }

  }
  getUsername() {

    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      this.userId = userDetail.id;
      this.stepCode = `&currBaseStepCode=${this.baseStepCode}&&assigneeId=${this.userId}`;

      this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
      this.changeIndex();
    } else {
    }
  }
  loadData(page: number, searchKey: string, pageSize: number, currBaseStepCode: string) {
    this.isShowLoading = true;
    try {
      this.docAssignServie.listPagingAdmstrDocsByBaseStep(page, searchKey, pageSize, currBaseStepCode).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // as ListPagingModel
          let data = result.data;
          // console.log(result.data.content[0].document.receiptNumber);
          this.changeUrl();
          if (data.content) this._listDocs = data.content
          // console.log(data.content)
          this.totalDocs = data.totalElements;
          this.getStyle(this._listDocs);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
          this.isShowLoading = false;

          if (error.statusText && error.statusText == "Unknown Error") {
            this.toast.error(this.translate.instant("globle_system_error"))
          }
          else this.toast.error(error.statusText);

        })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }
  getStyle(data){
    for(let item of data){
      let button = item.nextProcStepLinks;
      for(let buttons of button){
        buttons.styleUI = JSON.parse(buttons.styleUI);
      }
    }
  }
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    }, {
      key: "sort",
      value: this.sort
    }, {
      key: "sortBy",
      value: this.sortBy
    }, {
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
  changeIndex(){
    if (this.page != 1) {
      this.indexDoc = (this.pageSize * (this.page - 1)) + 1;
    }
    else {
      this.indexDoc = 1;
    }
  }
  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
    this.changeIndex();
    this.changeUrl()
  }

  search($event) {
    // debugger
    this.page = 1;
    this.searchKey = $event.search_string;
    // console.log( this.searchKey )
    this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
    this.changeUrl()

  }
  // assignDoc(e) {
  //   let type = "Assign";
  //   this.ModalAssign.open(type);
  // }
  // returnDoc(doc) {
  //   let type = "Return";
  //   this.ModalAssign.open(type);
  // }
  actionDoc(docId, item) {
    // console.log(row,item);
    let title = item?.name;
    this.ModalAssign.open(title, docId, item);
  }
  assignDocAll() {
    let type = "Assign";
    this.ModalAssign.open(type);
  }
  returnDocAll() {
    let type = "Return";
    this.ModalAssign.open(type);
  }
  detail(id) {
    // console.log(this.pageDetail);
    this.routerService.navigate([`major-handling/${this.pageDetail}`, id,'general-information'], { queryParams: {} });
  }
  unassigned() {
    this.page = 1;
    this.currentTab = 'unassigned';
    this.stepCode = `&currBaseStepCode=${this.baseStepCode}&assigneeId=${this.userId}`;
    this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);

  }
  assigned() {
    this.page = 1;
    this.currentTab = 'assigned';
    this.stepCode = `&prevBaseStepCode=${this.baseStepCode}&assignerId=${this.userId}`;
    this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);

  }
  saveAssign(data) {
    // console.log(data)
    try {
      this.documentService.AssignDoc(data).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result)
          if(result.data.totalElements ==1){
            this.toast.success(result.data.data[0].message);
          }
          else this.toast.success(result.message);
          
          this.ModalAssign.close();
          this.unassigned();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      },
        error => {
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
