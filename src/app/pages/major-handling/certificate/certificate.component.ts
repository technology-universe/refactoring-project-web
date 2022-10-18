import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { CertificateService } from '../shared/services/certificate.service';
import { BPCertModel } from '../shared/models/certificate.model'
import { TranslateService } from '@ngx-translate/core';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { FilterComponent } from './filter/filter.component';
import { FilterCertificateModel } from '../shared/models/certificate.model';

@Component({
  selector: 'app-certificate',
  templateUrl: './certificate.component.html',
  styleUrls: ['./certificate.component.scss']
})
export class CertificateComponent implements OnInit {
  code: string = "PBCertificate";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listCerts: BPCertModel[] = [];
  totalCerts: number = 0;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = "";
  sort: string = "desc";
  sortBy: string = "createdAt";

  @ViewChild(FilterComponent) _filterComp: FilterComponent;
  isShowFilter: boolean = false;
  filterData: FilterCertificateModel = {
    status: "",
    actType: "",
    certType: "",
    active: ""
  };

  constructor(public authService: AuthService, public toast: ToastrService, private certService: CertificateService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService, private mainService: MainService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        this.filterData.actType = data.actType ? data.actType : "";
        this.filterData.certType = data.certType ? data.certType : "";
        this.filterData.status = data.status ? data.status : "";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
    this.loadObjFields();
  }

  loadData(page: number, sort: string, sortBy:string, searchKey: string, filter: FilterCertificateModel) {
    this.isShowLoading = true;
    this.certService.getListPagingPBCert(page, sort, sortBy, searchKey, filter).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.listCerts = data.content;
        this.totalCerts = data.totalElements;
        this.changeUrl();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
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
    // }, {
    //   key: "certType",
    //   value: this.filterData.certType
    // }, {
    //   key: "actType",
    //   value: this.filterData.actType
    // }, {
    //   key: "status",
    //   value: this.filterData.status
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
        searchKey: this.searchKey,
        certType: this.filterData.certType,
        actType: this.filterData.actType,
        status: this.filterData.status
      },
      queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  formatDate(date: string) {
    return Basic.formatDateTime(date);
  }

  detail(data: BPCertModel){
    this.routerService.navigate([`major-handling/certificate/detail`, data.id], {queryParams: {}});
  }

  submitFilter($event){
    this.filterData = $event;
    this.page = 1;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey, this.filterData);
  }

  toggleFilter(){
    this.isShowFilter = !this.isShowFilter;
    if (this.isShowFilter) this._filterComp.show(this.filterData);
    else this._filterComp.hide();
  }
}
