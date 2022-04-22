import { Component, OnInit, ViewChild } from "@angular/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { BasicService } from "@core/services/basic/basic.service";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { Basic } from "@core/lib/basic";
import { AuthService } from "@app/core/services/auth/auth.service";

import { GroupPermissionModel, UserPermissionModel } from "@app/pages/system-management/shared/models/permission.model";
import { PermissionService } from "@app/pages/system-management/shared/services/permission.service";
import { UserService } from "@app/pages/user/shared/services/user.service";
import { UsersModel } from "@app/pages/system-management/shared/models/user.model";

@Component({
  selector: "surveyor-list",
  templateUrl: "./surveyor-list.component.html",
  styleUrls: ["./surveyor-list.component.scss"],
})
export class SurveyorListComponent implements OnInit {
  sort: string = "desc";
  sortBy: string = "createdAt";
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = "";

  //group permission
  groupPermissionId: string;
  selectedGroupPermission: GroupPermissionModel;

  //User permission
  showingData: UserPermissionModel[] = [];
  usersData: UsersModel[];

  //check users on group select
  selectedUser: string[] = [];
  isCheckAll: boolean = false;

  constructor(
    public authService: AuthService,
    private permService: PermissionService,
    public userService: UserService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public translate: TranslateService,
    public basicService: BasicService
  ) {}

  ngOnInit(): void {
    this.loadData(this.groupPermissionId, this.searchKey);
  }

  // onSelectedGroupPermission(groupPermission: GroupPermissionModel) {
  //   this.selectedGroupPermission = groupPermission;
  //   this.groupPermissionId = this.selectedGroupPermission.id;
  //   this.loadData(this.groupPermissionId, this.searchKey);
  //   this.isCheckAll = false;
  //   this.selectedUser = [];
  // }

  loadData(GP_id: string, searchKey: string) {
    let rs = {"code":0,"message":"Thành công","data":[{"permissionGroup":{"code":"ENTERPRISE","name":"Doanh nghiệp","status":1,"statusUpdAt":"2022-02-18 09:43:00","createdAt":"2022-02-18 09:43:00","updatedAt":"2022-02-18 09:43:00","id":"93da5d28-fdb6-4e99-265e-08d9f288611d"},"user":{"firstName":"tran","lastName":"an","birthday":"1993-10-12","username":"sonan93","phone":"0948693260","email":"sonan120393@gmail.com","statusUpdAt":"2021-10-03 22:17:17","createdAt":"2021-10-03 22:17:17","updatedAt":"2022-03-24 11:09:53","id":"8a7967fa-aaeb-4ffb-ddca-08d98680e373"},"id":"657f08fb-62f1-4ba8-e6f7-08d9f2889fec"},{"permissionGroup":{"code":"ENTERPRISE","name":"Doanh nghiệp","status":1,"statusUpdAt":"2022-02-18 09:43:00","createdAt":"2022-02-18 09:43:00","updatedAt":"2022-02-18 09:43:00","id":"93da5d28-fdb6-4e99-265e-08d9f288611d"},"user":{"firstName":"Quang","lastName":"Trần Văn","birthday":"2021-11-24","username":"tvquang","phone":"0914694142","email":"tvquang@vnpt.vn","address":"42 Phạm Ngọc Thạch","statusUpdAt":"2021-11-24 16:36:49","createdAt":"2021-11-24 16:36:49","updatedAt":"2022-01-17 15:52:54","id":"b191f27f-9efa-42a9-94b3-08d9aeeb7c63"},"id":"b9d4642b-ca1b-430a-4480-08d9f4e232ca"},{"permissionGroup":{"code":"ENTERPRISE","name":"Doanh nghiệp","status":1,"statusUpdAt":"2022-02-18 09:43:00","createdAt":"2022-02-18 09:43:00","updatedAt":"2022-02-18 09:43:00","id":"93da5d28-fdb6-4e99-265e-08d9f288611d"},"user":{"firstName":"Thái","lastName":"Duy","birthday":"1990-01-24","username":"duythai_ent","phone":"0813712030","email":"buihoduythai@vnpt.vn","address":"Sớ Công Thương Bình Dương Tầng 8, Tháp A, Trung tâm hành chính tỉnh Bình Dương","statusUpdAt":"2022-02-17 10:18:23","createdAt":"2022-02-17 10:18:23","updatedAt":"2022-02-23 17:27:53","id":"9bdb672f-95c0-4939-1197-08d9f1c427d6"},"id":"d8a1466f-ecfb-4775-4481-08d9f4e232ca"},{"permissionGroup":{"code":"ENTERPRISE","name":"Doanh nghiệp","status":1,"statusUpdAt":"2022-02-18 09:43:00","createdAt":"2022-02-18 09:43:00","updatedAt":"2022-02-18 09:43:00","id":"93da5d28-fdb6-4e99-265e-08d9f288611d"},"user":{"firstName":"Hoàng Phúc","lastName":"Nguyễn","username":"nhphuc","email":"hoangphucdt47@hotmail.com","statusUpdAt":"2022-03-31 10:44:06","createdAt":"2022-03-31 10:44:06","updatedAt":"2022-03-31 10:44:06","id":"74941c76-1dc8-4e11-6d59-08da12c8b542"},"id":"f3e8f85b-f465-4534-702c-08da12c8b546"}]}
    // let rs = {"code":0,"message":"Thành công","data":[]}
    let result = rs as ApiReturnModel;
    if (result.code == 0) {
      this.showingData = result.data as UserPermissionModel[];
    } else {
      if (!this.authService.checkInvalidResponse(result))
        this.toast.error(result.message);
    }
    // this.permService.UP_getListByGroupPermission(GP_id, searchKey).subscribe(
    //   (rs) => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.showingData = result.data as UserPermissionModel[];
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result))
    //         this.toast.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.toast.error(error.message);
    //   }
    // );
  }

  checkBox(data: UserPermissionModel) {
    if (this.isCheckAll) return this.isCheckAll;
    else {
      return Basic.isArrayIncludesObject(this.selectedUser, data.user);
    }
  }

  onCheck(data: UserPermissionModel, $event: boolean) {
    if ($event) {
      this.selectedUser = Basic.pushData(this.selectedUser, data.user.id);
    } else {
      this.selectedUser = Basic.removeData(this.selectedUser, data.user.id);
    }

    if (this.selectedUser.length === this.showingData.length)
      this.isCheckAll = true;
    else this.isCheckAll = false;
  }

  onCheckAll() {
    if (this.isCheckAll) {
      this.selectedUser = [];
      for (let user of this.showingData) {
        this.selectedUser.push(user.user.id);
      }
    } else {
      this.selectedUser = [];
    }
  }

  onSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.groupPermissionId, this.searchKey);
  }
}
