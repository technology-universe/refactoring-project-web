import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { MainService } from "@core/services/main/main.service";
import { SurveyPlanService } from "../../shared/services/survey-plan.service";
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
