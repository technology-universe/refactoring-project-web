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


@Component({
  selector: 'app-document-management',
  templateUrl: './document-management.component.html',
  styleUrls: ['./document-management.component.scss'],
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
  ]

})
export class DocumentManagementComponent implements OnInit {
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
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,

    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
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
  }
  submitUpdateDoc(event) {

  }

  getLayerFields(layerCode, layerSubCode) {
    this.documentService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {

        this.layerFields = result.data as LayerFieldsModel[];
        this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  changeIndex(){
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
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }



  selectCert(id, idx) {
    this.routerService.navigate(['major-handling/document-management', id,'general-information']);
  }

  getData() {
    this.newData = [];
    this.objectData = [];
    if (this._listDocs.length > 0) {
      const valueToRemove = ["id", "objectId", "code", "reprName", "email", "createdAt", "statusUpdAt", "updatedAt", "district", "ward",  "DocApplicantId", "CurrDocProcStepId", "PrevProcStep"];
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
}
