import { Component, EventEmitter, Input, OnInit, Output, ViewEncapsulation } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { Basic } from "@app/core/lib/basic";
import { AuthService } from "@app/core/services/auth/auth.service";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import { UserPermissionService } from "@app/core/services/permission/services/user-permission.service";
import { SurveyPlanModel } from "@app/pages/field-survey/shared/models/survey-plan.model";
import { SearchService } from "@app/pages/field-survey/shared/services/search.service";
import { SurveyPlanService } from "@app/pages/field-survey/shared/services/survey-plan.service";
import { SearchWidgetConfig } from "@app/pages/maps/data-management/widgets/search-widget/search-widget.config";
import { ApiReturnModel, ListPagingModel } from "@app/shared/models/global.model";
import { LayerFieldsModel } from "@app/shared/models/layerlist.model";
import { ObjClassModel } from "@app/shared/models/main.model";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";

@Component({
  selector: "survey-data-table",
  templateUrl: "./survey-data-table.component.html",
  styleUrls: ["./survey-data-table.component.scss", "../selection-widget/selection-widget.component.scss"],
  encapsulation: ViewEncapsulation.None
})
export class SurveyDataTableComponent implements OnInit {
  @Output() onClickRow = new EventEmitter<object>();
  @Output() onSubmitSearch = new EventEmitter<object>();
  @Input() showingResults: any[] = [];
  @Input() isSearching: boolean = false;
  @Input() selectedLayer: ObjClassModel = new ObjClassModel();
  @Input() selectedLayerFields: LayerFieldsModel[] = [];
  @Input() allResults: number = 0;

  // Search Attributes
  searchKey: string = "";
  selectboxTitle: string = "search-widget-selectbox_title";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  constructor(
    public translate: TranslateService,
    private layerListService: LayerListService,
    private userPermService: UserPermissionService,
    private searchService: SearchService,
    private toast: ToastrService,
    private authService: AuthService,
    private planService: SurveyPlanService,
    private activatedRoute: ActivatedRoute
  ) {
    this.activatedRoute.params.subscribe((params) => {
      // this.surveyId = params.id;
    });
  }

  ngOnInit(): void {

  }

  originalOrder() {
    return 0;
  }

  rowClick(data) {
    let obj = {
      layer: this.selectedLayer,
      data: data,
    };
    this.onClickRow.emit(obj);
  }

  onKeyUpSearch($event) { 
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes() { 
    this.onSubmitSearch.emit({ value: this.searchKey });
  }
}
