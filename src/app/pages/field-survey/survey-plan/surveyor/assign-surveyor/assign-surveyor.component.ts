import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { BasicService } from "@core/services/basic/basic.service";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { Basic } from "@core/lib/basic";
import { AuthService } from "@app/core/services/auth/auth.service";
import { GroupPermissionModel } from "@app/shared/models/user-permission.model";
import { UserPermissionModel } from "@app/pages/system-management/shared/models/permission.model";
import { UsersModel } from "@app/pages/system-management/shared/models/user.model";
import { UserService } from "@app/pages/user/shared/services/user.service";
import { CreateSurveyorComponent } from "./create-surveyor/create-surveyor.component";
import { SurveyModel } from "@app/shared/models/survey.model";
import { SurveyorService } from "@app/pages/field-survey/shared/services/surveyor.services";

@Component({
  selector: "assign-surveyor",
  templateUrl: "./assign-surveyor.component.html",
  styleUrls: ["./assign-surveyor.component.scss"],
})
export class AssignSurveyorComponent implements OnInit {
  @Input() surveyData: SurveyModel[] = [];

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  dataId: string;

  sort: string = "desc";
  sortBy: string = "createdAt";
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = "";

  //group permission
  surveyCode: string;
  selectedGroupPermission: GroupPermissionModel;

  //User permission
  showingData: UserPermissionModel[] = [];
  usersData: UsersModel[];
  @ViewChild(CreateSurveyorComponent) actionModal;

  //check users on group select
  selectedUser: string[] = [];
  isCheckAll: boolean = false;

  constructor(
    public authService: AuthService,
    public userService: UserService,
    public surveyorService: SurveyorService,
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public translate: TranslateService,
    public basicService: BasicService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    console.log(this.surveyData);
  }

  // onSelectedGroupPermission(groupPermission: GroupPermissionModel) {
  //   this.selectedGroupPermission = groupPermission;
  //   this.surveyCode = this.selectedGroupPermission.id;
  //   this.loadData(this.surveyCode, this.searchKey);
  //   this.isCheckAll = false;
  //   this.selectedUser = [];
  // }

  onDeleteGroupPermission() {
    this.selectedGroupPermission = null;
    this.surveyCode = "";
  }

  loadData(surveyCode: string) {
    this.surveyorService.getListAssigningSurveyor(surveyCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      debugger
      if (result.code == 0) {
        this.showingData = result.data  as UserPermissionModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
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
    this.loadData(this.surveyCode);
  }

  openCreateModal() {
    this.actionModal.open(this.surveyCode);
  }

  submitAction($event) {
    this.actionModal.close();
    for (let itemUser of $event.selectionUsers) {
      let data = {
        survey: { id: $event.selectionSurveyors.id },
        user: { id: itemUser.id },
      };
      this.surveyorService.createSurveyor(this.dataId, data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("surveyor_create_success"));
            this.loadData(this.surveyCode);
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    }
  }

  openDeleteModal(type: string, id: string) {
    this.modalType = "delete";
    let data;
    if (type === "user") {
      this.title = "permission-user_perm_delete_title";
      this.subTitle = "permission-user_perm_delete_subtitle";
      data = {
        type: type,
        id: [id],
      };
    } else if (type === "multi-users") {
      this.title = "permission-user_perm_delete_title";
      this.subTitle = "permission-user_perm_delete_subtitle";
      data = {
        type: type,
        id: this.selectedUser,
      };
    }
    this.deleteModal.open(data);
  }

  submitDelete($event) {
    this.deleteModal.close();
    if ($event.type === "user" || $event.type === "multi-users") {
      this.onDelete($event.id);
    }
  }

  onDelete($event) {
    for (let userId of $event) {
      // this.permService
      //   .UP_deleteUserFromGroupPermission(
      //     this.selectedGroupPermission.id,
      //     userId
      //   )
      //   .subscribe(
      //     (rs) => {
      //       let result = rs as ApiReturnModel;
      //       if (result.code == 0) {
      //         this.toast.success(
      //           this.translate.instant("permission-user_perm_delete_success")
      //         );
      //         this.loadData(this.surveyCode, this.searchKey);
      //         this.selectedUser = [];
      //       } else {
      //         if (!this.authService.checkInvalidResponse(result))
      //           this.toast.error(result.message);
      //       }
      //     },
      //     (error) => {
      //       this.toast.error(error.message);
      //     }
      //   );
    }
  }
}
