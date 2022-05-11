import { Component, OnInit, ViewChild } from "@angular/core";
import { ApiReturnModel } from "@shared/models/global.model";
import { BasicService } from "@core/services/basic/basic.service";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { Basic } from "@core/lib/basic";
import { AuthService } from "@app/core/services/auth/auth.service";
import { GroupPermissionModel } from "@app/shared/models/user-permission.model";
import { UsersModel } from "@app/pages/system-management/shared/models/user.model";
import { UserService } from "@app/pages/user/shared/services/user.service";
import { CreateSurveyorComponent } from "./create-surveyor/create-surveyor.component";
import { SurveyModel, SurveyorModel } from "@app/shared/models/survey.model";
import { SurveyorService } from "@app/pages/field-survey/shared/services/surveyor.services";
import { SurveyPlanService } from "@app/pages/field-survey/shared/services/survey-plan.service";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";

@Component({
  selector: "assign-surveyor",
  templateUrl: "./assign-surveyor.component.html",
  styleUrls: ["./assign-surveyor.component.scss"],
})
export class AssignSurveyorComponent implements OnInit {
  surveyData: SurveyModel;

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  surveyId: string;

  sort: string = "desc";
  sortBy: string = "createdAt";
  page: number = 1;
  pageSize: number = 10;

  //search
  searchKey: string = "";
  // scrollbarBody: PerfectScrollbarConfigInterface = {};
  // scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  
  //group permission
  surveyCode: string;
  selectedGroupPermission: GroupPermissionModel;

  //User permission
  showingData: SurveyorModel[] = [];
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
    public basicService: BasicService,
    public surveyPlanService: SurveyPlanService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.surveyId = params.id;
    });
  }

  ngOnInit(): void {
    this.surveyPlanService.readSurvey(this.surveyId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.surveyData = result.data as SurveyModel;
          this.surveyCode = this.surveyData.code;
          this.loadData(this.surveyCode, this.searchKey);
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

  loadData(surveyCode: string, searchKey: string) {
    this.surveyorService.getListAssigningSurveyor(surveyCode, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;      
      if (result.code == 0) {
        this.showingData = result.data as SurveyorModel[];
        this.isCheckAll = false;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkBox(surveyorData: SurveyorModel) {
    if (this.isCheckAll) return this.isCheckAll;
    else {
      let isChecked = Basic.isArrayIncludesObject(this.selectedUser, surveyorData.id);
      console.log(isChecked);
      return isChecked;
    }
  }

  onCheck(surveyorData: SurveyModel, $event: boolean) {
    this.selectedUser.push(surveyorData.id)
    if (this.selectedUser.length === this.showingData.length)
      this.isCheckAll = true;
    else this.isCheckAll = false;
  }

  onCheckAll() {
    if (this.isCheckAll) {
      this.selectedUser = [];
      for (let surveyor of this.showingData) {
        this.selectedUser.push(surveyor.id);
      }
    } else {
      this.selectedUser = [];
    }
  }

  onSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.surveyCode, this.searchKey);
  }

  openCreateModal() {
    this.actionModal.open(this.surveyCode);
  }

  submitAction($event) {
    this.actionModal.close();
    for (let itemUser of $event.selectionUsers) {
      let data = {
        survey: { id: this.surveyData.id, code: this.surveyData.code },
        user: { id: itemUser.id },
      };
      this.surveyorService.createSurveyor(data).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("surveyor-user_create_success"));
            this.loadData(this.surveyData.code, this.searchKey);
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
      this.title = "surveyor-user_delete_subtitle";
      this.subTitle = "surveyor-user_delete_subtitle";
      data = {
        type: type,
        id: [id],
      };
    } else if (type === "multi-users") {
      this.title = "surveyor-user_delete_subtitle";
      this.subTitle = "surveyor-user_delete_subtitle";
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

  onDelete(surveyorIdList) {
    for (let surveyorId of surveyorIdList) {
      this.surveyorService.deleteSurveyor(surveyorId).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(
              this.translate.instant("surveyor-user_delete_success")
            );
            this.loadData(this.surveyCode, this.searchKey);
            this.selectedUser = [];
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
}
