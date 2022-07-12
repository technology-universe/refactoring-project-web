import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { SearchService } from '../../shared/services/search.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { SearchWidgetConfig } from './search-widget.config';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';

@Component({
  selector: 'search-widget',
  templateUrl: './search-widget.component.html',
  styleUrls: ['./search-widget.component.scss']
})
export class SearchWidgetComponent implements OnInit {
  /*******************************
   **Component hiển thị đồng bộ***
   **giao diện của search widget**
   *******************************/
  @Output() onClose = new EventEmitter<any>();
  @Output() onClickSearchRow = new EventEmitter<object>();//onSpatialSearch
  @Output() onSpatialSearch = new EventEmitter<object>();//onSpatialSearch
  @Output() onDrawSearch = new EventEmitter<object>();//onDrawSearch
  @Output() onRefreshDrawSearch = new EventEmitter<object>();//onRefreshDrawSearch
  @Output() onClearDrawSearch = new EventEmitter<object>();//onClearDrawSearch
  @ViewChild('tabset') tabset;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @ViewChild(SearchboxComponent) _searchbox;

  @Input() set inputListLayers(v: LayerListModel[]) {
    this.listLayers = v;
  }

  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionType: PermissionType = PermissionType.view;

  _widgetSize: string = "md";

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isHiddenSearchWidget: boolean = true;
  isSearchAttributes: boolean = true;

  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;
  selectedLayerFields: LayerFieldsModel[];
  showingResults: any = [];
  allResults: number = 0;

  page: number = 1;
  pageSize: number = 10;
  sort: string = "asc";
  sortBy: string = "objectId";

  isSearching: boolean = false;
  // Search Attributes
  searchKey: string = "";
  searchKeyForDownload: string = "";
  selectboxTitle: string = "search-widget-selectbox_title";

  //Search Spatial
  selectedSearchSpatialType: string = "";
  searchSpatialType = SearchWidgetConfig.typeOfSearchSpatial;
  shapeTypes = {
    rectangle: DrawType.BOX,
    circle: DrawType.CIRCLE,
    radius: DrawType.CIRCLE_RADIUS,
    changeRadius: DrawType.CIRCLE_CHANGE_RADIUS,
    freehand: DrawType.POLYGON_FREEHAND,
  }
  allSpatialQueryResults: any = [];
  allResultIds: string[] = [];
  radius: number = 5000;
  centerGeom: any;

  constructor(
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private layerListService: LayerListService,
    private userPermService: UserPermissionService,
    private searchService: SearchService,
    private toast: ToastrService,
    private mapService: MapService,
    private mapOLService: MapServiceOL,
    private authService: AuthService
    ) {
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }
  //#region Main Func
  loadData() {
    // this.layerListService.getList("").subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.listLayers = result.data as LayerListModel[];
    //     for (let layer of this.listLayers) {
    //       if (!this.checkPermission(layer, this._permissionType)) this.listLayers = Basic.removeObj(this.listLayers, layer);
    //     }
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
  }

  changeTab($event) {
    this.selectedLayer = null;
    this.clearAttributesSearch()
    this.clearSpatialSearch();
  }

  getLayerFields(layerCode, layerSubCode) {
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayerFields = result.data as LayerFieldsModel[];
        if (this._currentRole === "LGSP") this.filterNotShowingAndSharingFields();
        else this.filterNotShowingFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  filterNotShowingAndSharingFields() {
    for (let item of this.selectedLayerFields) {
      if (SearchWidgetConfig.notShowingFields.includes(item.code) || item.allowShare == 0) {
        this.selectedLayerFields = Basic.removeObj(this.selectedLayerFields, item);
      }
    }
  }

  filterNotShowingFields() {
    for (let item of this.selectedLayerFields) {
      if (SearchWidgetConfig.notShowingFields.includes(item.code)) {
        this.selectedLayerFields = Basic.removeObj(this.selectedLayerFields, item);
      }
    }
  }

  open() {
    this.loadData();
    this._widgetSize = 'md';
    this._selectbox.refresh();
    this.isHiddenSearchWidget = false;
  }

  close() {
    this.isHiddenSearchWidget = true;
    this.selectedLayer = null;
    this.clearAttributesSearch()
    this.clearSpatialSearch();
    this.onClose.emit();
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

  rowClick(data) {
    let obj = {
      layer: this.selectedLayer,
      data: data
    }
    this.onClickSearchRow.emit(obj);
  }

  onSelectLayer(typeOfSearch, $event) {
    if (typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes) this.isSearchAttributes = true;
    else this.isSearchAttributes = false;

    // this.clearAttributesSearch();
    this.clearSpatialSearch();
    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    this.getLayerFields(this.selectedLayer.code, this.selectedLayer.subCode);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  changePage($event) {
    this.page = $event as number;
    if (this.isSearchAttributes) {
      this.loadSearchData(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
    }
  }

  downloadExcel() {
    this.mapOLService.exportAttributeSearchDataToExcel(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKeyForDownload).subscribe(rs => {
      Basic.exportExcel(rs, this.selectedLayer.code);
    }, error => {
      this.toast.error(error.message);
    })
  }

  clearAttributesSearch() {
    this.searchKey = "";
    if (this._searchbox) this._searchbox.refresh();
    this.searchKeyForDownload = "";
    this.showingResults = [];
    this.allResults = 0;
  }
  //#endregion

  //#region Search Attributes
  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes() {
    this.page = 1;
    // this.searchAttributesAll();
    this.searchKeyForDownload = this.searchKey;
    if (this.selectedLayer) this.loadSearchData(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadSearchData(code: string, subCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    this.isSearching = true;
    this.searchService.searchListPaging(code, subCode, page, sort, sortBy, searchKey).subscribe(rs => {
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
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isSearching = false;
      this.toast.error(error.message);
    })
  }

  searchAttributesAll() {
    this.searchService.searchAll(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allResults = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region Search Spatial
  onSelectSpatialType(type: string) {
    this.selectedSearchSpatialType = type;
    const data = {
      layer: this.selectedLayer,
      shapeType: type,
      radius: this.radius,
    };
    this.onDrawSearch.emit(data);
    // this.selectedSearchSpatialType =  type;
    // this.changeSpatialSearchType();
    // switch (this.selectedSearchSpatialType) {
    //   case this.searchSpatialType.rectangle:
    //     this.mapService.drawRectangle((e, geometry)=> {
    //       let returnData = {
    //         type: this.searchSpatialType.rectangle,
    //         geometry: geometry,
    //         layerData: this.selectedLayer
    //       }
    //       this.onSpatialSearch.emit(returnData)
    //     })
    //     break;

    //   case this.searchSpatialType.circle:
    //     this.mapService.drawCircle((e, geometry)=> {
    //       let returnData = {
    //         type: this.searchSpatialType.circle,
    //         geometry: geometry,
    //         layerData: this.selectedLayer
    //       }
    //       this.onSpatialSearch.emit(returnData)
    //     })
    //     break;

    //   case this.searchSpatialType.lasso:
    //     this.mapService.drawPolygon(SearchWidgetConfig.drawPolygonType.lasso, (e, geometry)=> {
    //       let returnData = {
    //         type: this.searchSpatialType.lasso,
    //         geometry: geometry,
    //         layerData: this.selectedLayer
    //       }
    //       this.onSpatialSearch.emit(returnData)
    //     })
    //     break;

    //   case this.searchSpatialType.radius:
    //     this.mapService.drawPoint( (coord, pointGeom) => {
    //       this.centerGeom = pointGeom;
    //       this.mapService.drawCircleByCenterAndRadius(pointGeom, this.radius, (circleGeom)=> {
    //         let returnData = {
    //           type: this.searchSpatialType.radius,
    //           geometry: circleGeom,
    //           layerData: this.selectedLayer
    //         }
    //         this.onSpatialSearch.emit(returnData)
    //       })
    //     })
    //   break;
    // }
  }

  onChangeRadius($event) {
    const data = {
      layer: this.selectedLayer,
      shapeType: this.shapeTypes.changeRadius,
      radius: this.radius,
    };
    this.onDrawSearch.emit(data);
    // if (this.centerGeom && this.radius > 0) {
    //   this.mapService.drawCircleByCenterAndRadius(this.centerGeom, this.radius, (circleGeom) => {
    //     let returnData = {
    //       type: this.searchSpatialType.radius,
    //       geometry: circleGeom,
    //       layerData: this.selectedLayer
    //     }
    //     this.onSpatialSearch.emit(returnData)
    //   })
    // }
  }

  clearSpatialSearch() {
    this.centerGeom = null;
    this.selectedSearchSpatialType = "";
    this.allSpatialQueryResults = [];
    this.onClearDrawSearch.emit();
    // this.mapService.clearSpatialQueryResults();
    // this.mapService.resetDraw();
    // this.mapService.clearSearchByRadiusGraphic();
  }

  refreshSpatialSearch() {
    this.centerGeom = null;
    this.onSelectSpatialType(this.selectedSearchSpatialType)
    this.allSpatialQueryResults = [];
    this.onRefreshDrawSearch.emit();
    // this.mapService.clearSpatialQueryResults();
    // this.mapService.clearDraw();
    // this.mapService.clearSearchByRadiusGraphic();
  }

  changeSpatialSearchType() {
    this.centerGeom = null;
    this.allSpatialQueryResults = [];
    // this.mapService.clearSearchByRadiusGraphic();
    // this.mapService.clearSpatialQueryResults();
    // this.mapService.clearDraw();
  }

  showDataDrawSearch(data) {
    this.showingResults = [];
    this.allSpatialQueryResults = data;
    for (const item of data) {
      const obj = this.resultDataProcessing(item);
      this.showingResults.push(obj);
    }
    this.isSearching = false;
  }

  onSpatialQueryResults($event) {
    // this.isSearching = true;
    // this.allResultIds = [];
    // this.showingResults = [];
    // this.allSpatialQueryResults = $event;

    // for (let item of this.allSpatialQueryResults) {
    //   let id = item.Id.replace("{", "").replace("}", "").toLowerCase();
    //   this.allResultIds.push(id);
    // }

    // let searchLayer = {
    //   code: this.selectedLayer.code,
    //   subCode: this.selectedLayer.subCode,
    //   name: this.selectedLayer.name
    // } as LayerEditorModel;

    // if (this.allResultIds.length > 0) {
    //   this.mapService.getSearchSpatialData(this.allResultIds, searchLayer).subscribe(rs => {
    //     this.isSearching = false;
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       if (result.data.data) {
    //         for (let item of result.data.data) {
    //           let obj = this.resultDataProcessing(item);
    //           this.showingResults.push(obj);
    //         }
    //       }
    //     } else {
    //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.isSearching = false;
    //     this.toast.error(error.message);
    //   })
    // } else {
    //   this.isSearching = false;
    //   this.showingResults = [];
    // }
  }

  exportDrawSearchDataToExcel() {
    const searchLayer = {
      code: this.selectedLayer.code,
      subCode: this.selectedLayer.subCode,
      name: this.selectedLayer.name
    } as LayerEditorModel;

    if (this.listLayers?.length > 0) {
      const listDataId = this.listLayers.map(element => element.id);
      this.mapOLService.exportDrawSearchDataToExcel(listDataId, searchLayer).subscribe(rs => {
        Basic.exportExcel(rs, searchLayer.code);
      }, error => {
        this.toast.error(error.message);
      });
    }
  }
  //#endregion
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