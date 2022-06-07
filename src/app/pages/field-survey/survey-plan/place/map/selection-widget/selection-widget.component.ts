import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { SearchService } from '@app/pages/maps/data-management/shared/services/search.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { SearchWidgetConfig } from '@app/pages/maps/data-management/widgets/search-widget/search-widget.config';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { SurveyPlanService } from '../../../../shared/services/survey-plan.service';
import { SurveyPlanModel } from '../../../../shared/models/survey-plan.model';
import { ActivatedRoute } from "@angular/router";
import { ObjClassModel } from '@app/shared/models/main.model';

@Component({
  selector: 'selection-widget',
  templateUrl: './selection-widget.component.html',
  styleUrls: ['./selection-widget.component.scss']
})
export class SelectionWidgetComponent implements OnInit {

   @Output() onClickSearchRow = new EventEmitter<object>();

   //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionType: PermissionType = PermissionType.view;

  _widgetSize: string = "md";

   scrollbarBody: PerfectScrollbarConfigInterface =  {};
   scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
   
   selectedLayer: ObjClassModel = new ObjClassModel;
   selectedLayerFields: LayerFieldsModel[] = [];
   showingResults: any = [];
   allResults: number = 0;

   page: number = 1;
   pageSize: number = 10;
   sort: string = "asc";
   sortBy: string = "objectId";

   isSearching: boolean = false;
   // Search Attributes
   searchKey: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";

   //survey
   surveyId: string = "";
   selectedSurvey: SurveyPlanModel = new SurveyPlanModel;
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, private userPermService: UserPermissionService,
    private searchService: SearchService, private toast:ToastrService, private mapService: MapService, private authService: AuthService,
    private planService: SurveyPlanService, private activatedRoute: ActivatedRoute) { 
      this.activatedRoute.params.subscribe(params => {
        this.surveyId = params.id;
      })
  }
 
  ngOnInit(): void {
     //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
    this.loadData(this.surveyId);
  }
  //#region Main Func
  loadData(id: string) {
    this.planService.readSurvey(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedSurvey = result.data;
        this.selectedLayer = this.selectedSurvey.objClass;
        this.getLayerFields(this.selectedLayer.code, this.selectedLayer.subCode);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayerFields = result.data as LayerFieldsModel[];
        // if (this._currentRole === "LGSP") this.filterNotShowingAndSharingFields();
        // else this.filterNotShowingFields();
        this.filterNotShowingFields();
        this.submitSearchAttributes();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  filterNotShowingAndSharingFields(){
    for (let item of this.selectedLayerFields) { 
      if (SearchWidgetConfig.notShowingFields.includes(item.code) || item.allowShare == 0) {
        this.selectedLayerFields = Basic.removeObj(this.selectedLayerFields, item);
      }
    }
  }

  filterNotShowingFields(){
    for (let item of this.selectedLayerFields) { 
      if (SearchWidgetConfig.notShowingFields.includes(item.code)) {
        this.selectedLayerFields = Basic.removeObj(this.selectedLayerFields, item);
      }
    }
  }
 
  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  checkType(value){
    return typeof value;
  }

  originalOrder(){
    return 0;
  }

  rowClick(data) {
    let obj = {
      layer: this.selectedLayer,
      data: data
    };
    this.onClickSearchRow.emit(obj);
  }

  changePage($event){
    this.page = $event as number;
    this.loadSearchData(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  //#endregion

  //#region Search Attributes
  onKeyUpSearch($event){
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes(){
    this.page = 1;
    if(this.selectedLayer) this.loadSearchData(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadSearchData(code: string, subCode: string, page: number, sort: string, sortBy: string, searchKey: string){
    this.isSearching = true;
    this.searchService.searchListPaging(code, subCode, page, sort, sortBy, searchKey).subscribe(rs => {
      this.isSearching = false;
      let result = rs as ApiReturnModel;
      let data = result.data as ListPagingModel;
      this.allResults = data.totalElements;
      this.showingResults = [];
      if (result.code == 0) {
        if (data.content.length) {
          for (let item of data.content){
            let obj = this.resultDataProcessing(item);
            this.showingResults.push(obj);
          }
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isSearching = false;
      this.toast.error(error.message);
    })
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
