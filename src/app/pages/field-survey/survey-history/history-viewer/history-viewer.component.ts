import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import {
  LayerListModel,
  LayerFieldsModel,
  SurveyListModel,
  UserListModel,
} from "@shared/models/layerlist.model";
import { Basic } from "@core/lib/basic";
import { ToastrService } from "ngx-toastr";
import { ApiReturnModel, ListPagingModel } from "@shared/models/global.model";
import { AuthService } from "@core/services/auth/auth.service";
import { CacheAll } from "@app/core/lib/cache";
import { CacheConst } from "@app/core/constant/AnyConstant";
import { environment } from "@env/environment";
import { SearchStatusEnum } from "../../shared/enums/search-status.enum";
import { SearchWidgetConfig } from "@app/pages/zoning-management-ol/widgets/search-widget/search-widget.config";
import { FeatureStatusEnum } from "../../shared/enums/feature-status.enum";
import { DecimalPipe } from '@angular/common';

@Component({
  selector: "history-viewer",
  templateUrl: "./history-viewer.component.html",
  styleUrls: ["./history-viewer.component.scss"],
  providers: [DecimalPipe]
})
export class HistoryViewerComponent implements OnInit {
  arcgisServerUrl: string = environment.ARCGIS_SERVER_URL;

  @Output() onSelectLayer = new EventEmitter<LayerListModel>();//onSelectLayer
  @Output() onSubmitSearch = new EventEmitter<object>();//onSubmitSearch
  @Output() onClickSearchRow = new EventEmitter<object>();//onSpatialSearch
  @Output() onSubmitShowTracking = new EventEmitter<object>();//onSubmitShowTracking

  @ViewChild('SurveyHistoryViewerSelectSearchBox') _surveyHistoryViewerSelectSearchBox;
  @ViewChild('SurveyNameSelectSearchBox') _surveyNameSelectSearchBox;
  @ViewChild('SurveyorSelectSearchBox') _surveyorSelectSearchBox;
  @ViewChild('SearchDataTable') _dataSearchBox;

  _widgetSize: string = "md";

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;

  listSurveys: SurveyListModel[] = [];
  selectedSurvey: SurveyListModel;

  listSurveyors: UserListModel[] = [];
  selectedSurveyor: UserListModel;

  selectedLayerFields: LayerFieldsModel[];
  showingResults: any = [];

  sortOrder: string = "asc";
  sortBy: string = "time";
  page: number = 1;
  pageSize: number = 10;

  allResults: number = 0;
  // Search Attributes
  isSearching: SearchStatusEnum = SearchStatusEnum.Searching;
  isSearched: SearchStatusEnum = SearchStatusEnum.Searched;
  searchingStatus: SearchStatusEnum = SearchStatusEnum.None;
  
  isTracking: FeatureStatusEnum = FeatureStatusEnum.Doing;
  isTracked: FeatureStatusEnum = FeatureStatusEnum.Done;
  trackingStatus: FeatureStatusEnum = FeatureStatusEnum.None;

  searchKey: string = "";
  selectboxTitle: string = "search-widget-selectbox_title";
  selectboxTitleSurvey: string = "search-widget-selectbox_title-survey";
  selectboxTitleSurveyor: string = "search-widget-selectbox_title-personnel";
  userId: string;

  constructor(
    public translate: TranslateService,
    private layerListService: LayerListService,
    private toast: ToastrService,
    private authService: AuthService,
    private decimalPipe: DecimalPipe,
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  ngOnInit(): void {
    this.loadData();
  }

  //#region Main Func
  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayerFields = result.data as LayerFieldsModel[];
        this.selectedLayerFields = this.filterNotShowingFields(this.selectedLayerFields);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData() {
    this.layerListService.getList("").subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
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

  loadSurveyData(layerCode: string) {
    this.layerListService.getListSurvey(layerCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listSurveys = result.data as SurveyListModel[];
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

  loadSurveyorData(surveyCode: string) {
    this.layerListService.getListSurveyor(surveyCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listSurveyors = this.transformSurveyorDataForSelectBox(result.data) as UserListModel[];
          this.listSurveyors.unshift({
            id: undefined,
            name: "Tất cả",
            content1: null,
            content2: null
          })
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

  transformSurveyorDataForSelectBox(surveyorData: any) {
    let results: UserListModel[] = [];
    for (let i = 0; i < surveyorData.length; i++) {
      if (surveyorData[i].user) {
        const EMPTY_STR = "";
        let phone = (surveyorData[i].user?.phone) ? surveyorData[i].user.phone + " - " : EMPTY_STR;
        let email = (surveyorData[i].user?.email) ? surveyorData[i].user.email : EMPTY_STR;
        let fullname = surveyorData[i].user.firstName + " " + surveyorData[i].user.lastName;
        let username = surveyorData[i].user.username;

        let surveyorItem = {
          id: surveyorData[i].id,
          name: fullname,
          content1: username,
          content2: (phone + email) !== EMPTY_STR ? phone + email : null
        };
        results.push(surveyorItem);
      }
    }
    return results;
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  handleSelectLayer(event) {
    this.listSurveys = [];
    this.listSurveyors = [];

    this._surveyNameSelectSearchBox.refresh();
    this._surveyorSelectSearchBox.refresh();
    this._dataSearchBox.refresh();
    this.searchingStatus = SearchStatusEnum.None;
    this.allResults = 0;
    this.showingResults = [];

    this.selectedLayer = event.data as LayerListModel;
    this.selectedSurvey = null;
    this.loadSurveyData(this.selectedLayer.code);
    this.getLayerFields(this.selectedLayer.code, this.selectedLayer.subCode);
    this.onSelectLayer.emit(this.selectedLayer);
  }

  onSelectSurveyLayer($event) {
    this.listSurveyors = [];

    this._surveyorSelectSearchBox.refresh();
    this._dataSearchBox.refresh();
    this.searchingStatus = SearchStatusEnum.None;
    this.allResults = 0;
    this.showingResults = [];

    this.selectedSurvey = $event.data as SurveyListModel;
    this.loadSurveyorData(this.selectedSurvey.code);
  }

  onSelectSurveyorLayer($event) {
    this.selectedSurveyor = $event.data;
  }

  rowClick(data) {
    let obj = {
      layer: this.selectedLayer,
      data: data
    }
    this.onClickSearchRow.emit(obj);
  }

  originalOrder() {
    return 0;
  }

  submitShowTracking() {
    let searchKey = "";
    let surveyorId = this.selectedSurveyor?.id;
    let surveyCode = this.selectedSurvey.code;
    this.trackingStatus = FeatureStatusEnum.Doing;

    this.layerListService.getListPointTracking(this.sortBy, this.sortOrder, searchKey, surveyCode, surveyorId).subscribe(
      (rs) => {
        this.trackingStatus = FeatureStatusEnum.Done;
        let result = rs as ApiReturnModel;
        let data = result.data;
        if (data?.length === 0) {
          // this.mapService.clearSurveyTrackingJourney();
          this.toast.error(this.translate.instant('field-survey-survey-history-tracking_error'));
          return;
        }
        // this.mapService.showSurveyTrackingJourney(data);
        // this.mapService.zoomToPolygon(data[0].shape, 14);
        this.onSubmitShowTracking.emit(data);
      },
      (error) => {
        this.trackingStatus = FeatureStatusEnum.Done;
        this.toast.error(error.message);
      }
    )
  }

  submitSearch() {
    let surveyorId = this.selectedSurveyor?.id;
    let surveyCode = this.selectedSurvey.code;
    let layerCode = this.selectedLayer.code;
    let layerSubCode = this.selectedLayer.subCode;
    this.searchingStatus = SearchStatusEnum.Searching;
    this.allResults = 0;
    this.showingResults = [];

    this.layerListService.getListSurveyorPoint(this.page, surveyorId, surveyCode, layerCode, layerSubCode, this.searchKey, this.sortBy, this.sortOrder).subscribe(
      (rs) => {
        this.searchingStatus = SearchStatusEnum.Searched;
        const result = rs as ApiReturnModel;
        const data = result.data as ListPagingModel;
        this.allResults = data.totalElements;

        if (result.code == 0) {
          if (data.content.length) {
            const content = data.content;
            // this.mapService.mapView.graphics.removeAll();

            for (const item of content) {
              const obj = this.resultDataProcessing(item);
              // this.mapService.addPointMarkerWithCallback(obj, this.selectedLayer.iconUrl, this.rowClick.bind(this));
              this.showingResults.push(obj);
            }
            this.onSubmitSearch.emit(content);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.searchingStatus = SearchStatusEnum.Searched;
        this.toast.error(error.message);
      }
    )
  }
  //#endregion

  filterNotShowingFields(dataFields: any){
    for (let item of this.selectedLayerFields) { 
      if (SearchWidgetConfig.notShowingFields.includes(item.code)) {
        dataFields = Basic.removeObj(dataFields, item);
      }
    }
    return dataFields;
  }

  resultDataProcessing(item) {
    let obj = {};
    for (let field of this.selectedLayerFields) {
      let code = Basic.lowercaseFirstLetter(field.code);
      let value = "";
      if (item[code]) {
        if (typeof item[code] === "object" && code === "shape") value = item[code];
        else if (typeof item[code] === "object" && item[code].name) value = item[code].name;
        else if (typeof item[code] === "object" && item[code].length === 0) value = 'global_false';
        else if (typeof item[code] === "object" && item[code].length > 0) value = 'global_true';
        else if (typeof item[code] === "string" || typeof item[code] === "number") value = item[code];

        if (['int', 'long', 'float', 'double'].includes(field.dataType)) value = this.decimalPipe.transform(item[code], '1.0-10');
      } else {
        value = 'global_no-infor';
      }
      obj[code] = {
        name: field.name,
        value: value
      }
    }
    return obj;
  }

  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes() {
    this.page = 1;
    this.submitSearch();
  }

  changePage($event) {
    this.page = $event as number;
    this.submitSearch();
  }
}
