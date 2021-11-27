import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BPService } from '../../shared/services/bp.service';
import { AdmstrDocModel } from '@app/pages/major-handling/shared/models/document.model';
import { DocAssignService } from './reused/service/service-doc-assign.service';
import { ModalAssignComponent } from '../../reused/modal-assign/modal-assign.component';
import { Basic } from '@app/core/lib/basic';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';

@Component({
  selector: 'app-doc-assign',
  templateUrl: './doc-assign.component.html',
  styleUrls: ['./doc-assign.component.scss']
})
export class DocAssignComponent implements OnInit {
  baseStepCode: string = "DOC_ASSIGN";
  userAssignId: string;
  stepCode: string = `&currBaseStepCode=${this.baseStepCode}`;
  // currentBaseStep: BaseStepModel = new BaseStepModel;
  currentTab: string = "unassigned";

  isShowLoading: boolean = false;
  // selectStatus: string = '';
  // titleStatus: string = '';
  _listDocs: AdmstrDocModel[] = [];
  listDocs: AdmstrDocModel[] = [];
  totalDocs: number = 0;
  objectData = [];
  newData: any[] = [];
  //pagination
  page: number;
  pageSize: number = 5;
  layerFields: any = [];
  //search
  searchKey: string = "";
  url: string;
  //sort
  sort: string = "asc";
  sortBy: string = "code";
  //table
  isCheckAll: boolean = false;
  selectDoc: string[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  @ViewChild(ModalAssignComponent) ModalAssign;
  constructor(
    public authService: AuthService,
    private bpService: BPService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    public docAssignServie: DocAssignService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit() {
    this.getListBaseStep();
    this.getUsername();
    this.getLayerFields("PBDocument", "");
  }
  onCheckAll() {
    // debugger
    if (this.isCheckAll) {
      this.selectDoc = []
      for (let doc of this.listDocs) {
        this.selectDoc.push(doc.id);
      }
    } else {
      this.selectDoc = []
    }
  }
  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      let id = userDetail.id;
      this.userAssignId = id;
      // console.log(userDetail);
      this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.stepCode);
    } else {
    }
  }
  checkBox(data: AdmstrDocModel) {
    // debugger
    if (this.isCheckAll) return this.isCheckAll;
    else {
      return Basic.isArrayIncludesObject(this.selectDoc, data);
    }
  }
  onCheck(data: AdmstrDocModel, $event: boolean) {
    // debugger
    if ($event) {
      this.selectDoc = Basic.pushData(this.selectDoc, data.id);
    } else {
      this.selectDoc = Basic.removeData(this.selectDoc, data.id);
    }

    if (this.selectDoc.length === this.listDocs.length) this.isCheckAll = true;
    else this.isCheckAll = false;
  }
  // getListBaseStep() {
  //   try {
  //     this.bpService.listBaseSteps("").subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         console.log(result.data)

  //         for (let step of result.data) {
  //           if (step.code === this.baseStepCode) this.currentBaseStep = step;
  //         }
  //         console.log(this.currentBaseStep)
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }

  getLayerFields(layerCode, layerSubCode) {
    try {
      this.docAssignServie.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // console.log(this.layerFields)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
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

  loadData(page: number, searchKey: string, pageSize: number, assignerId: string, currBaseStepCode: string) {
    this.isShowLoading = true;
    // debugger
    try {
      this.docAssignServie.listPagingAdmstrDocsByBaseStep(page, searchKey, pageSize, assignerId, currBaseStepCode).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          // console.log(result)
          this.changeUrl();
          if (data.content) this._listDocs = data.content as AdmstrDocModel[];
          this.totalDocs = data.totalElements;
          this.getData();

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

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.baseStepCode);
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.baseStepCode);

  }

  getData() {
    this.newData = [];
    // this._objectData = [];
    this.objectData = [];
    if (this._listDocs.length > 0) {
      const valueToRemove = ["id", "objectId", "currProcStep", "admstrProced", "code", "reprName", "email", "createdAt", "statusUpdAt", "updatedAt", "district", "ward", "name"];
      const dateFormat = ["receivedDate", , "returnedDate", "completedDate"]
      for (let a = 0; a < valueToRemove.length; a++) {
        this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
      }
      this.layerFields.forEach(item => this.objectData.push(item.name));
      // this.genderHeadTable();
      for (let i = 0; i < this._listDocs.length; i++) {
        let objectData = Object.keys(this._listDocs[i]);
        // let _data=[];
        let _dataDetail = {};
        for (let key of objectData) {
          // debugger
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this._listDocs[i][key];
          // key= b[0].name;
          let a = dateFormat.filter(item => item.toLowerCase() == key.toLowerCase())
          if (a.length > 0) {
            this._listDocs[i][key] = this.FormatDateToDDMMYYY(this._listDocs[i][key])
          }
          if (obj instanceof Object) {
            this._listDocs[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this._listDocs[i][key];
            // _dataDetail[key] = this._listDocs[i][key];
            // this._objectData.push(b[0].name);
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this._listDocs[i][key];
            // _dataDetail[key] = this._listDocs[i][key];
            // this._objectData.push(b[0].name);

          }
          // _dataDetail[b[0].name] = this.allDataTable[i][key]
        }
        this.newData.push(_dataDetail);

      }
      // console.log(this.newData)

      this.listDocs = this.newData;
    }


  }
  // genderHeadTable() {
  //   this._objectData = [];
  //   for (let key of this.objectData) {
  //     let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
  //     if (b.length > 0) {
  //       this._objectData.push(b[0].name);
  //     }
  //   }
  //   this._objectData = this._objectData.filter(item => item !== 'Id hồ sơ');
  // }
  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }
  assignDoc(e) {
    let type = "Assign";
    this.ModalAssign.open(type);
  }
  returnDoc(doc) {
    let type = "Return";
    this.ModalAssign.open(type);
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
    // console.log(id)
    this.routerService.navigate(['major-handling/doc-assign/detail', id], { queryParams: {} });
  }
  unassigned() {
    this.page = 1;
    this.currentTab = 'unassigned';
    this.stepCode = `&currBaseStepCode=${this.baseStepCode}`;
    this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.stepCode);

  }
  assigned() {
    this.page = 1;
    this.currentTab = 'assigned';
    this.stepCode = `&prevBaseStepCode=${this.baseStepCode}`;
    this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.stepCode);

  }
  saveAssign(e) {

  }
  // checkUrl() {
  //   let url = this.routerService.url;
  //   url = url.replace('/major-handling/', "");
  //   url = url.replace('-', "_");

  //   let arr = url.split('?');

  //   this.baseStepCode = arr[0].toUpperCase();
  //   console.log(this.baseStepCode)
  // }
  getListBaseStep() {
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result)
          for (let step of result.data) {
            // debugger
            if (step.code === this.baseStepCode) {
              this.url = `&currProcStepId=${step.id}`;
            }
          }
          // this.loadData(this.page, this.searchKey, this.pageSize, this.userAssignId, this.baseStepCode);


        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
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
