import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BPService } from '../../shared/services/bp.service';
import { DocAssignService } from './reused/service/service-doc-assign.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-doc-assign',
  templateUrl: './doc-assign.component.html',
  styleUrls: ['./doc-assign.component.scss']
})
export class DocAssignComponent implements OnInit {
  baseStepCode: string = "DOC_ASSIGN";
  userId: string;
  stepCode: string = `&currBaseStepCode=${this.baseStepCode}`;

  currentTab: string = "unassigned";

  isShowLoading: boolean = false;

  _listDocs: any[] = [];
  listDocs:  any[]= [];
  totalDocs: number = 0;
  objectData = [];
  newData: any[] = [];
  page: number;
  pageSize: number = 5;
  layerFields: any = [];
  searchKey: string = "";
  url: string;
  sort: string = "asc";
  sortBy: string = "code";
  isCheckAll: boolean = false;
  selectDoc: string[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    public authService: AuthService,
    private bpService: BPService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    public docAssignServie: DocAssignService,
    private userPermissionService: UserPermissionService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit() {
    this.checkPermission();
    this.getListBaseStep();
    this.getUsername();
  }

  checkPermission() {
    this.userPermissionService.checkPermissionToAccessBPPage(this.baseStepCode);
  }


  getUsername() {
    let json = CacheAll.getCookie(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(CacheAll.getCookie(CacheConst.USER_DETAIL)));

      let id = userDetail.id;
      this.userId = id;
      this.stepCode = this.stepCode + `&assigneeId=${this.userId}`;
      this.loadData(this.page, this.searchKey, this.pageSize, this.stepCode);
    } else {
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

  loadData(page: number, searchKey: string, pageSize: number, currBaseStepCode: string) {
    this.isShowLoading = true;
    try {
      this.docAssignServie.listPagingAdmstrDocsByBaseStep(page, searchKey, pageSize, currBaseStepCode).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data ;
          this.changeUrl();
          if (data.content) this._listDocs = data.content 
          this.totalDocs = data.totalElements;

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
    this.loadData(this.page, this.searchKey, this.pageSize,  this.stepCode);
  }

  FormatDateToDDMMYYY(date) {
    let newDate = "";
    let spliTime = date.split(" ");

    let arr = spliTime[0].split("-");
    newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
    return newDate
  }

  detail(id) {
    this.routerService.navigate(['major-handling/doc-assign', id ,'general-information',''], { queryParams: {} });
  }
  unassigned() {
    this.page = 1;
    this.currentTab = 'unassigned';
    this.stepCode = `&currBaseStepCode=${this.baseStepCode}&assigneeId=${this.userId}`;
    this.loadData(this.page, this.searchKey, this.pageSize,  this.stepCode);

  }
  assigned() {
    this.page = 1;
    this.currentTab = 'assigned';
    this.stepCode = `&prevBaseStepCode=${this.baseStepCode}&assignerId=${this.userId}`;
    this.loadData(this.page, this.searchKey, this.pageSize,  this.stepCode);

  }
  saveAssign(e) {

  }

  getListBaseStep() {
    try {
      this.bpService.listBaseSteps("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          for (let step of result.data) {
            if (step.code === this.baseStepCode) {
              this.url = `&currProcStepId=${step.id}`;
            }
          }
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
