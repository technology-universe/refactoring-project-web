import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from "@core/services/main/main.service";
// import { SurveyPlanService } from "../../shared/services/survey-plan.service";
// import { SurveyPlanModel } from "../../shared/models/survey-plan.model";
import { BaseEntModel, ObjectFieldModel } from "@app/shared/models/main.model";
import { FieldsService } from "@core/services/fields/fields.service";

@Component({
  selector: "app-create",
  templateUrl: "./create.component.html",
  styleUrls: ["./create.component.scss"],
})
export class CreateComponent implements OnInit {
  // code: string = "FSTSurvey";
  // subCode: string = "";
  // objFields: ObjectFieldModel[] = [];
  // entsData: BaseEntModel[] = [];

  // isCreatePage: boolean = true;
  // isShowLoading: boolean = false;
  // scrollbarConfig: PerfectScrollbarConfigInterface = {};
  // _returnData: object = {};

  // _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "actstartdatetime", "actenddatetime"];

  // dataId: string = "";
  // // showingData: SurveyPlanModel = new SurveyPlanModel();

  // constructor(
  //   private mainService: MainService,
  //   private authService: AuthService,
  //   private activatedRoute: ActivatedRoute,
  //   public toast: ToastrService,
  //   public basicService: BasicService,
  //   public translate: TranslateService,
  //   // private planService: SurveyPlanService,
  //   private fieldsService: FieldsService
  // ) {
  //   this.activatedRoute.params.subscribe((params) => {
  //     this.dataId = params.id;
  //   });
  // }

  ngOnInit(): void {
    // this.checkPageType();
  }

  // checkPageType() {
  //   if (this.dataId) {
  //     this.isCreatePage = false;
  //   } else {
  //     this.isCreatePage = true;
  //   }
  //   this.loadObjFields();
  // }

  // loadObjFields() {
  //   this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.objFields = result.data;
  //         if (this.isCreatePage) {
  //           this.showingData = new SurveyPlanModel();
  //           this.filterNotInputFields();
  //         } else {
  //           this.loadData(this.dataId);
  //         }
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // loadData(id: string) {
  //   this.planService.readSurvey(id).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.showingData = result.data;
  //         this.filterNotInputFields();
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // back() {
  //   this.basicService.backToPreviousPage(`field-survey/survey-plan`);
  // }

  // //#region Auto Form
  // onFormChange($event) {
  //   this._returnData = $event;
  // }

  // filterNotInputFields() {
  //   this._returnData = AutoFormProcess.FormatToShowing(
  //     this.showingData,
  //     this.isCreatePage,
  //     this.objFields,
  //     this._notShowingEditorFields
  //   );
  // }
  // //#endregion

  // //#region submit data
  // submit() {
  //   let requirementData = AutoFormProcess.checkDataRequirement(
  //     this._returnData
  //   );
  //   if (requirementData.isValid) {
  //     let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
  //     if (this.isCreatePage) this.create(data);
  //     else this.update(this.dataId, data);
  //   } else {
  //     let fields = requirementData.invalidFields.join(", ");
  //     this.toast.error(
  //       this.translate
  //         .instant("popup-editor-error_required")
  //         .replace("{fields}", fields)
  //     );
  //   }
  // }

  // create(data) {
  //   this.planService.createSurvey(data).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(
  //           this.translate.instant("inspection-plan-create_success")
  //         );
  //         this.back();
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // update(id: string, data) {
  //   this.planService.updateSurvey(id, data).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(
  //           this.translate.instant("inspection-plan-update_success")
  //         );
  //         this.back();
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }
  //#endregion
}
