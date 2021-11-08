import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { AdmstrDocModel } from '../shared/models/bp.model';
import { BPService } from '../shared/services/bp.service';

@Component({
  selector: 'app-document-management',
  templateUrl: './document-management.component.html',
  styleUrls: ['./document-management.component.scss']
})
export class DocumentManagementComponent implements OnInit {
  isShowLoading: boolean = false;
  selectedadmstrDocId:string='';
  listDocs: AdmstrDocModel[] = [];
  totalDocs: number = 0;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

  constructor(
    public authService: AuthService,
    private bpService: BPService,
    public toast: ToastrService,
    // public translate: TranslateService, 
    // private routerService: Router, 
    public activatedRoute: ActivatedRoute, 
    public basicService: BasicService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.loadData(this.selectedadmstrDocId, this.page, this.sort, this.sortBy, this.searchKey)
  }
  submitUpdateDoc(event) {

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

  loadData(admstrDocId: string, page: number, sort: string, sortBy: string, searchKey: string) {
    this.isShowLoading = true;
    try {
      this.bpService.listPagingAdmstrDocs(admstrDocId, page, sort, sortBy, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.changeUrl();
          if (data.content) this.listDocs = data.content as AdmstrDocModel[];
          this.totalDocs = data.totalElements;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.isShowLoading = false;
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isShowLoading = false;
      this.toast.error(error.statusText);
    }
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.selectedadmstrDocId, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.selectedadmstrDocId, this.page, this.sort, this.sortBy, this.searchKey);
  }
  edit(doc){

  }
  detail(doc){

  }
}
