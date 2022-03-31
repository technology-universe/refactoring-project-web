import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { PubSubService } from "@core/services/pub-sub/pub-sub.service";
import { LayerListService } from "@core/services/layerlist/layerlist.service";
import {
  LayerListModel,
  LayerFieldsModel,
  SurveyListModel,
  SurveyorListModel,
} from "@shared/models/layerlist.model";
import { Basic } from "@core/lib/basic";
import { SelectboxWSearchComponent } from "@reused/selectbox-w-search/selectbox-w-search.component";
import { ToastrService } from "ngx-toastr";
import { ApiReturnModel, ListPagingModel } from "@shared/models/global.model";
import { MapService } from "@core/map/services/map.service";
import { LayerEditorModel } from "@shared/models/layerlist.model";
import { AuthService } from "@core/services/auth/auth.service";
import { UserPermissionService } from "@core/services/permission/services/user-permission.service";
import { PermissionType } from "@core/services/permission/enums/permission.enum";
import { CacheAll } from "@app/core/lib/cache";
import { CacheConst } from "@app/core/constant/AnyConstant";
import { SearchService } from "@app/pages/zoning-management/shared/services/search.service";

@Component({
  selector: "history-viewer",
  templateUrl: "./history-viewer.component.html",
  styleUrls: ["./history-viewer.component.scss"],
})
export class HistoryViewerComponent implements OnInit {
  @ViewChild(SelectboxWSearchComponent) _selectbox;

  _widgetSize: string = "md";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;

  listSurveys: SurveyListModel[] = [];
  selectedSurvey: SurveyListModel;

  listSurveyors: SurveyorListModel[] = [];
  selectedSurveyor: SurveyorListModel;

  selectedLayerFields: LayerFieldsModel[];
  showingResults: any = [];

  allResults: number = 0;
  sort: string = "asc";
  sortBy: string = "objectId";

  isSearching: boolean = false;
  // Search Attributes
  searchKey: string = "";
  searchKeyForDownload: string = "";
  selectboxTitle: string = "search-widget-selectbox_title";
  selectboxTitleSurvey: string = "search-widget-selectbox_title-survey";
  selectboxTitleSurveyor: string = "search-widget-selectbox_title-personnel";
  userId: string;

  constructor(
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private layerListService: LayerListService,
    private toast: ToastrService,
    private mapService: MapService,
    private searchService: SearchService,
    private authService: AuthService
  ) {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
  }

  ngOnInit(): void {
    this.loadData();
  }

  //#region Main Func
  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayerFields = result.data as LayerFieldsModel[];
        // if (this._currentRole === "LGSP") this.filterNotShowingAndSharingFields();
        // else this.filterNotShowingFields();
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

  loadSurveyData(layerId: string, layerCode: string) {
    this.layerListService.getListSurvey(layerId, layerCode).subscribe(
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
    this.layerListService.getListSurveyor(surveyCode, this.userId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listSurveyors = this.transformSurveyorDataForSelectBox(result.data) as SurveyorListModel[];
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
    let results = [];
    for (let i = 0; i < surveyorData.length; i++) {
      let surveyorItem = {
        id: surveyorData[i].user.id,
        code: surveyorData[i].user.code,
        name: surveyorData[i].user.username
      };
      results.push(surveyorItem);
    }
    return results;
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  onSelectLayer($event) {
    this.selectedLayer = $event.data as LayerListModel;
    this.loadSurveyData(this.selectedLayer.id, this.selectedLayer.code);
    this.getLayerFields(this.selectedLayer.code, this.selectedLayer.subCode);
  }

  onSelectSurveyLayer($event) {
    this.selectedSurvey = $event.data as SurveyListModel;
    this.loadSurveyorData(this.selectedSurvey.code);
  }

  onSelectSurveyorLayer($event) {
    this.selectedSurveyor = $event.data as SurveyorListModel;
    console.log(this.selectedSurveyor);
  }

  rowClick(data) {
    console.log("rowclick: ", data);
    // let obj = {
    //   layer: this.selectedLayer,
    //   data: data
    // }
    // this.onClickSearchRow.emit(obj);
  }

  originalOrder(){
    return 0;
  }

  submitSearch() {
    let surveyorId = this.selectedSurveyor.id;
    let surveyCode = this.selectedSurvey.code;
    let layerCode = this.selectedLayer.code;
    let layerSubCode = this.selectedLayer.subCode;

    this.layerListService.getListSurveyorPoint(surveyorId, surveyCode, layerCode, layerSubCode, this.sortBy, this.sort).subscribe(
      (rs) => {
        this.isSearching = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allResults = result.data.length;
          for (let item of result.data){
            let obj = this.resultDataProcessing(item);
            this.showingResults.push(obj);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    )
  }

  clearAttributesSearch(){
    // this._selectbox.refresh();
    // this.showingResults = [];
    // this.allResults = 0;
    // this.selectboxTitle = "search-widget-selectbox_title";
    // this.selectboxTitleSurvey = "search-widget-selectbox_title-survey";
    // this.selectboxTitleSurveyor = "search-widget-selectbox_title-personnel";
  }
  //#endregion

  resultDataProcessing(item){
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
}
