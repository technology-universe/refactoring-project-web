import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { MainService } from "@core/services/main/main.service";
import { ObjectFieldModel, BaseEntModel } from "@app/shared/models/main.model";

import { InspectionPlanModel } from "@app/pages/inspection/shared/models/plan.model";
import { PlanService } from "@app/pages/inspection/shared/services/plan.service";
import { SurveyPlanService } from "../../shared/services/survey-plan.service";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
// import { InspectionPlanModel } from '../../shared/models/plan.model';
// import { PlanService } from '../../shared/services/plan.service';

@Component({
  selector: "app-detail",
  templateUrl: "./detail.component.html",
  styleUrls: ["./detail.component.scss"],
})
export class DetailComponent implements OnInit {
  code: string = "FSTSurvey";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel();
  notShowingFields: string[] = ["Id"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];

  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "start";

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private layerListService: LayerListService,
    private surveyPlanService: SurveyPlanService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.loadData(this.dataId);
  }

  loadData(id: string) {
    this.surveyPlanService.readSurvey(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          let surveyCode = result.data.code;
          this.loadPointPlace(surveyCode);
          this.loadObjFields();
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

  loadPointPlace(surveyCode: string) {
    this.layerListService
      .getListPointPlace(this.sortBy, this.sort, this.searchKey, surveyCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.targets = result.data;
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

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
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

  back() {
    this.basicService.backToPreviousPage(`field-survey/survey-plan`);
  }
}
