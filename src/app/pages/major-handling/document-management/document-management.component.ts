import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { BPService } from '../shared/services/bp.service';
import { AdmstrDocModel, statisticPBDoc } from './reused/model';
import { DocumentService } from './reused/service/service-document.service';

@Component({
  selector: 'app-document-management',
  templateUrl: './document-management.component.html',
  styleUrls: ['./document-management.component.scss']
})
export class DocumentManagementComponent implements OnInit {
  isShowLoading: boolean = false;
  selectStatus: string = '';
  titleStatus: string = '';
  _listDocs: AdmstrDocModel[] = [];
  listDocs: AdmstrDocModel[] = [];
  _objectData = [];
  totalDocs: number = 0;
  objectData = [];
  //pagination
  page: number;
  pageSize: number = 10;
  layerFields: any;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "code";
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataHeader: any;
  constructor(
    public authService: AuthService,
    // private bpService: BPService,
    public toast: ToastrService,
    // public translate: TranslateService, 
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    private documentService: DocumentService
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
    let data: statisticPBDoc = {
      timeType: null,
      year: null,
      quarter: null,
      month: null,
      fromDate: null,
      toDate: null,
      departmentCode: "all",
      criteriaCode: "status",
      admstrProcedCode: "all"
    }
    this.getAPIDoc(data);
  }
  submitUpdateDoc(event) {

  }

  getLayerFields(layerCode, layerSubCode) {
    try {
      this.documentService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // console.log(this.layerFields)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  statusCert(e) {
    // debugger
    console.log(e);
    this.titleStatus = 'Danh sách hồ sơ ' + e.name.toLowerCase();
    this.selectStatus = e.code;
    this.loadData(this.selectStatus, this.page, this.sort, this.sortBy, this.searchKey);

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

  loadData(statusCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    this.isShowLoading = true;
    try {
      this.documentService.listPagingAdmstrDocs(statusCode, page, sort, sortBy, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          console.log(rs)
          this.changeUrl();
          if (data.content) this._listDocs = data.content as AdmstrDocModel[];
          this.totalDocs = data.totalElements;
          this.getData();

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
    this.loadData(this.selectStatus, this.page, this.sort, this.sortBy, this.searchKey);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.selectStatus, this.page, this.sort, this.sortBy, this.searchKey);
  }

  getAPIDoc(data) {
    try {
      this.documentService.createStatisticPBDoc(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result);
          let cri = result.data.structure.criteria.values;
          let data = result.data.statistic;
          this.genderDataHeader(cri, data);
          // this.toast.success(result.message);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  selectCert(id, idx) {
    console.log(id)
    this.routerService.navigate(['major-handling/document-management/detail', id], { queryParams: {} });
  }
  genderDataHeader(cri, data) {
    for (let i = 0; i < data.length; i++) {
      let item = cri.filter(item => item.code === data[i].code);
      if (item.length > 0) {
        data[i].name = item[0].name;
      }
    }
    this.dataHeader = data;
  }
  getData() {

    this._objectData = [];
    this.objectData = [];
    if (this.totalDocs > 0) {
      this.objectData = Object.keys(this._listDocs[0]);
      const valueToRemove = ["objectId"];
      const dateFormat = ["statusUpdAt", "updatedAt", "receivedDate", "createdAt"]
      // "certExpDate", "certIssuedDate", "certExpDate", "certIssuedDate"
      for (let a = 0; a < valueToRemove.length; a++) {
        this.objectData = this.objectData.filter(item => item !== valueToRemove[a]);
      }
      this.genderHeadTable();
      for (let i = 0; i < this._listDocs.length; i++) {
        // let _data=[];
        // let _dataDetail = {}
        for (let key of this.objectData) {
          // debugger
          // let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this._listDocs[i][key];
          // key= b[0].name;
          let a = dateFormat.filter(item => item == key)
          if (a.length > 0) {
            this._listDocs[i][key] = this.FormatDateToDDMMYYY(this._listDocs[i][key])
          }
          if (obj instanceof Object) {
            this._listDocs[i][key] = obj.name;
          }
          // if (b.length == 0) {
          //   _dataDetail[key] = this._listDocs[i][key];
          //   this._objectData.push(b[0].name);
          // }
          // if (b.length > 0) {
          //   _dataDetail[key] = this._listDocs[i][key];
          //   this._objectData.push(b[0].name);

          // }
          // _dataDetail[b[0].name] = this.allDataTable[i][key]
        }
        // newData.push(_dataDetail);
      }
      // console.log(this.newData)
      this.listDocs = this._listDocs;
      // this.objectData = Object.keys(this.listDocs[0]);
    }

    // this.changePage();

  }
  genderHeadTable() {
    this._objectData = [];
    for (let key of this.objectData) {
      let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
      if (b.length > 0) {
        this._objectData.push(b[0].name);
      }
    }
    this._objectData = this._objectData.filter(item => item !== 'Id hồ sơ');
  }
  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }
}
