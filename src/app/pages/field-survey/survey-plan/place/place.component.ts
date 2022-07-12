import { Component, OnInit, ViewChild, ElementRef, Input } from "@angular/core";
import { MapService } from "@core/map/services/map.service";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from "@core/services/main/main.service";
import { SurveyPlanService } from "../../shared/services/survey-plan.service";
import { SurveyPlanModel } from "../../shared/models/survey-plan.model";
import { BaseEntModel, ObjectFieldModel } from "@app/shared/models/main.model";
import { FieldsService } from "@core/services/fields/fields.service";

@Component({
  selector: "app-place",
  templateUrl: "./place.component.html",
  styleUrls: ["./place.component.scss"],
})
export class PlaceComponent implements OnInit {
  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private planService: SurveyPlanService,
    private fieldsService: FieldsService
  ) { }

  ngOnInit(): void { }

  back() {
    this.basicService.backToPreviousPage(`field-survey/survey-plan`);
  }
}
