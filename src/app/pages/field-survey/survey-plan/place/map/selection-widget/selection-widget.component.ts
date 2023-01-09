import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  Input,
  ViewChild,
} from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import { LayerFieldsModel } from "@shared/models/layerlist.model";
import { Basic } from "@core/lib/basic";
import { SearchService } from "@app/pages/maps/data-management-ol/shared/services/search.service";
import { ToastrService } from "ngx-toastr";
import { ApiReturnModel, ListPagingModel } from "@shared/models/global.model";
import { SearchWidgetConfig } from "@app/pages/maps/data-management-ol/widgets/search-widget/search-widget.config";
import { AuthService } from "@core/services/auth/auth.service";
import { SurveyPlanService } from "../../../../shared/services/survey-plan.service";
import { SurveyPlanModel } from "../../../../shared/models/survey-plan.model";
import { ActivatedRoute } from "@angular/router";
import { ObjClassModel } from "@app/shared/models/main.model";
import { surveyActiveTab } from "@app/pages/field-survey/shared/enums/feature-status.enum";
import { NgbTabset } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "selection-widget",
  templateUrl: "./selection-widget.component.html",
  styleUrls: ["./selection-widget.component.scss"],
})
export class SelectionWidgetComponent implements OnInit {
  @ViewChild(NgbTabset) _tableTab: NgbTabset;
  @Output() onClickRowTable = new EventEmitter<object>();
  @Output() onChangeTabTable = new EventEmitter<object>();
  @Output() onSubmitSearch = new EventEmitter<object>();

  activeTab: string = surveyActiveTab.CURRENT_DATA;
  _widgetSize: string = "md";

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  selectedLayer: ObjClassModel = new ObjClassModel();
  selectedLayerFields: LayerFieldsModel[] = [];
  showingResults: any[] = [];
  allResults: number = 0;

  page: number = 1;
  pageSize: number = 10;
  sort: string = "asc";
  sortBy: string = "objectId";

  // Search Attributes
  isSearching: boolean = false;
  searchKey = {
    currentSurveyTab: "",
    surveyDataTab: ""
  };

  //survey
  surveyId: string = "";
  selectedSurvey: SurveyPlanModel = new SurveyPlanModel();

  constructor(
    public translate: TranslateService,
    private layerListService: LayerListService,
    private searchService: SearchService,
    private toast: ToastrService,
    private authService: AuthService,
    private planService: SurveyPlanService,
    private activatedRoute: ActivatedRoute
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.surveyId = params.id;
    });
  }

  ngOnInit(): void { }

  ngAfterViewInit(): void {
    this.selectCurrentSurveyTab();
  }

  changeTab($event) {
    let tabId = $event.nextId;
    if (tabId === surveyActiveTab.CURRENT_DATA) {
      this.loadData(this.surveyId, surveyActiveTab.CURRENT_DATA);
    } else {
      this.loadData(this.surveyId, surveyActiveTab.SURVEY_DATA);
    }
    this.onChangeTabTable.emit($event);
  }

  selectCurrentSurveyTab() {
    this._tableTab.select(surveyActiveTab.CURRENT_DATA);
    this.loadData(this.surveyId, surveyActiveTab.CURRENT_DATA);
  }

  selectSurveyDataTab() {
    this._tableTab.select(surveyActiveTab.SURVEY_DATA);
    this.loadData(this.surveyId, surveyActiveTab.SURVEY_DATA);
  }

  //#region Main Func
  loadData(id: string, activeTab: string) {
    this.isSearching = true;
    this.planService.readSurvey(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedSurvey = result.data;
          this.selectedLayer = this.selectedSurvey.objClass;
          this.getLayerFields(
            this.selectedLayer.code,
            this.selectedLayer.subCode,
            activeTab
          );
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

  getLayerFields(layerCode, layerSubCode, activeTab) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerFields =
            result.data as LayerFieldsModel[];
          this.filterNotShowingFields();
          if (activeTab === surveyActiveTab.CURRENT_DATA) {
            this.activeTab = surveyActiveTab.CURRENT_DATA;
            this.loadCurrentSurveyData();
          } else {
            this.activeTab = surveyActiveTab.SURVEY_DATA;
            this.loadSurveyData();
          }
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

  getListSurveyPlace(surveyCode, searchKey) {
    this.isSearching = true;
    this.planService
      .getListSurveyPlace(
        surveyCode,
        this.page,
        this.pageSize,
        this.sort,
        this.sortBy,
        searchKey
      )
      .subscribe(
        (rs) => {
          this.isSearching = false;
          let result = rs as ApiReturnModel;
          let data = result.data as ListPagingModel;
          this.allResults = data.totalElements;
          this.showingResults = [];
          if (result.code == 0) {
            if (data.content.length) {
              for (let item of data.content) {
                let obj = this.resultDataProcessing(item);
                this.showingResults.push(obj);
              }
              
              this.onSubmitSearch.emit(data.content);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.isSearching = false;
          this.toast.error(error.message);
        }
      );
  }

  loadCurrentSurveyData() {
    this.page = 1;
    this.getListSurveyData(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey.currentSurveyTab
    );
  }

  loadSurveyData() {
    this.page = 1;
    this.getListSurveyPlace(this.selectedSurvey.code, this.searchKey.surveyDataTab);
  }

  filterNotShowingFields() {
    for (let item of this.selectedLayerFields) {
      if (SearchWidgetConfig.notShowingFields.includes(item.code)) {
        this.selectedLayerFields = Basic.removeObj(
          this.selectedLayerFields,
          item
        );
      }
    }
  }

  changePage($event) {    
    this.page = $event as number;
    if (this.activeTab === surveyActiveTab.CURRENT_DATA) {
      this.getListSurveyData(
        this.selectedLayer.code,
        this.selectedLayer.subCode,
        this.searchKey.currentSurveyTab);
    } else {
      this.getListSurveyPlace(this.selectedSurvey.code, this.searchKey.surveyDataTab);
    }
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  checkType(value) {
    return typeof value;
  }

  originalOrder() {
    return 0;
  }

  onClickRowTableData($event) {
    let emitterData = $event;
    emitterData.activeTab = this.activeTab;
    this.onClickRowTable.emit(emitterData);
  }
  //#endregion

  //#region Search Attributes
  onKeyUpSearch($event) {
    if (this.activeTab === surveyActiveTab.CURRENT_DATA) {
      this.searchKey.currentSurveyTab = $event.search_string;
    } else {
      this.searchKey.surveyDataTab = $event.search_string;
    }
  }

  submitSearchAttributes($event) {
    if (this.activeTab === surveyActiveTab.CURRENT_DATA) {
      this.searchKey.currentSurveyTab = $event.value;
      this.loadCurrentSurveyData();
    } else {
      this.searchKey.surveyDataTab = $event.value;
      this.loadSurveyData();
    }
  }

  getListSurveyData(
    code: string,
    subCode: string,
    searchKey
  ) {
    this.isSearching = true;
    this.searchService
      .searchListPaging(code, subCode, this.page, this.sort, this.sortBy, searchKey)
      .subscribe(
        (rs) => {
          this.isSearching = false;
          let result = rs as ApiReturnModel;
          let data = result.data as ListPagingModel;
          this.allResults = data.totalElements;
          this.showingResults = [];
          if (result.code == 0) {
            if (data.content.length) {
              for (let item of data.content) {
                let obj = this.resultDataProcessing(item);
                this.showingResults.push(obj);
              }
            }

            this.onSubmitSearch.emit(data.content);
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.isSearching = false;
          this.toast.error(error.message);
        }
      );
  }
  //#endregion

  resultDataProcessing(item) {
    let obj = {};
    for (let field of this.selectedLayerFields) {
      let code = Basic.lowercaseFirstLetter(field.code);
      let value = "";
      if (item[code]) {
        if (typeof item[code] === "object" && code === "shape")
          value = item[code];
        else if (typeof item[code] === "object" && item[code].name)
          value = item[code].name;
        else if (
          typeof item[code] === "object" &&
          item[code].length === 0
        )
          value = "global_false";
        else if (
          typeof item[code] === "object" &&
          item[code].length > 0
        )
          value = "global_true";
        else if (
          typeof item[code] === "string" ||
          typeof item[code] === "number"
        )
          value = item[code];
      } else {
        value = "global_no-infor";
      }
      obj[code] = {
        name: field.name,
        value: value,
      };
    }
    return obj;
  }
}
