import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { DocAssignService } from './reused/service/service-doc-assign.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { Base64 } from '@app/core/lib/encode';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { CookieService } from 'ngx-cookie-service';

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

  listDocs:  any[]= [];
  objectData = [];
  newData: any[] = [];
  page: number;
  pageSize: number = 10;
  layerFields: any = [];
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "code";
  isCheckAll: boolean = false;
  selectDoc: string[] = [];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public basicService: BasicService,
    public docAssignServie: DocAssignService,
    private userPermissionService: UserPermissionService,
    private _cookieService: CookieService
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
    this.getUsername();
  }

  checkPermission() {
    this.userPermissionService.checkPermissionToAccessBPPage(this.baseStepCode);
  }

  getUsername() {
    let json = this._cookieService.get(CacheConst.USER_DETAIL);
    if (json) {
      let userDetail = JSON.parse(Base64.decode(json));

      let id = userDetail.id;
      this.userId = id;
      this.stepCode = this.stepCode + `&assigneeId=${this.userId}`;
    }
  }

  changePage($event) {
    this.page = $event as number;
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
  }

  assigned() {
    this.page = 1;
    this.currentTab = 'assigned';
    this.stepCode = `&prevBaseStepCode=${this.baseStepCode}&assignerId=${this.userId}`;
  }
}
