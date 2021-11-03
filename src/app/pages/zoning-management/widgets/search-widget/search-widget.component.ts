import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '../../shared/services/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxWSearchComponent } from '../selectbox-w-search/selectbox-w-search.component';
import { SearchService } from '../../shared/services/search.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '../../shared/services/map.service';
import { SearchWidgetConfig } from './search-widget.config';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';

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
  @ViewChild('tabset') tabset;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @ViewChild(SearchboxComponent) _searchbox;

  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionType: PermissionType = PermissionType.view;

  scrollbarBody: PerfectScrollbarConfigInterface = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isHiddenSearchWidget: boolean = true;
  isSearchAttributes: boolean = true;

  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;
  selectedLayerFields: LayerFieldsModel[];
  showingResults: any = [];
  allResults: any = [];

  page: number = 1;
  pageSize: number = 10;
  sort: string = "asc";
  sortBy: string = "objectid";

  isSearching: boolean = false;
  // Search Attributes
  searchKey: string = "";
  searchKeyForDownload: string = "";
  selectboxTitle: string = "search-widget-selectbox_title";

  //Search Spatial
  selectedSearchSpatialType: string = "";
  searchSpatialType = SearchWidgetConfig.typeOfSearchSpatial;
  allSpatialQueryResults: any = [];
  allResultIds: string[] = [];
  radius: number = 5000;
  centerGeom: any;
  searchLayer: any;

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, private userPermService: UserPermissionService,
    private searchService: SearchService, private toast: ToastrService, private mapService: MapService, private authService: AuthService) {
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }
  //#region Main Func
  loadData() {
    try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          // for (let layer of this.listLayers) {
          //   if (!this.checkPermission(layer, this._permissionType)) this.listLayers = Basic.removeObj(this.listLayers, layer);
          // }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerFields = result.data as LayerFieldsModel[];
          // console.log({selectedLayerFields: this.selectedLayerFields});
          // if (this._currentRole === "LGSP") this.filterNotShowingAndSharingFields();
          // else this.filterNotShowingFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
    if (this._selectbox) {
      this._selectbox.refresh();
    }
    this.isHiddenSearchWidget = false;
  }

  close() {
    this.isHiddenSearchWidget = true;
    this.selectedLayer = null;
    this.clearAttributesSearch()
    this.clearSpatialSearch();
    this.onClose.emit();
  }

  checkType(value) {
    return typeof value;
  }

  originalOrder() {
    return 0;
  }

  rowClick(data) {
    console.log({
      showingdata: this.showingResults,
      data: data
    });
    this.onClickSearchRow.emit({
      data: data,
      layer: this.searchLayer
    });
  }

  onSelectLayer(typeOfSearch, $event) {
    if (typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes) this.isSearchAttributes = true;
    else this.isSearchAttributes = false;

    this.clearAttributesSearch();
    this.clearSpatialSearch();
    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    this.searchLayer = this.selectedLayer;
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
    try {
      this.mapService.downloadFeatureFromLayer(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKeyForDownload).subscribe(rs => {
        Basic.exportExcel(rs, this.selectedLayer.code);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  clearAttributesSearch() {
    this.searchKey = "";
    if (this._searchbox) this._searchbox.refresh();
    this.searchKeyForDownload = "";
    this.showingResults = [];
    this.allResults = [];
  }
  //#endregion

  //#region Search Attributes
  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes() {
    this.page = 1;
    this.searchAttributesAll();
    this.searchKeyForDownload = this.searchKey;
    this.loadSearchData(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey);
  }

  loadSearchData(code: string, subCode: string, page: number, sort: string, sortBy: string, searchKey: string) {
    try {
      this.isSearching = true;
      this.searchService.searchListPaging(code, subCode, page, sort, sortBy, searchKey).subscribe(rs => {
        this.isSearching = false;
        let result = rs as ApiReturnModel;
        this.showingResults = [];
        if (result.code == 0) {
          if (result.data.content.length) {
            for (let item of result.data.content) {
              if (!item.shape) {
                continue;
              } else {
                let obj = this.resultDataProcessing(item);
                this.showingResults.push(obj);
              }
            }
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  searchAttributesAll() {
    try {
      this.searchService.searchAll(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allResults = result.data;
          this.allResults = this.allResults.filter(item => item.shape);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion

  //#region Search Spatial
  onSelectSpatialType(type: string) {
    this.selectedSearchSpatialType = type;
    this.changeSpatialSearchType();
    switch (this.selectedSearchSpatialType) {
      case this.searchSpatialType.rectangle:
        this.mapService.drawRectangle((e, geometry) => {
          let returnData = {
            type: this.searchSpatialType.rectangle,
            geometry: geometry,
            layerData: this.selectedLayer
          }
          this.onSpatialSearch.emit(returnData)
        })
        break;

      case this.searchSpatialType.circle:
        this.mapService.drawCircle((e, geometry) => {
          let returnData = {
            type: this.searchSpatialType.circle,
            geometry: geometry,
            layerData: this.selectedLayer
          }
          this.onSpatialSearch.emit(returnData)
        })
        break;

      case this.searchSpatialType.lasso:
        this.mapService.drawPolygon(SearchWidgetConfig.drawPolygonType.lasso, (e, geometry) => {
          let returnData = {
            type: this.searchSpatialType.lasso,
            geometry: geometry,
            layerData: this.selectedLayer
          }
          this.onSpatialSearch.emit(returnData)
        })
        break;

      case this.searchSpatialType.radius:
        this.mapService.drawPoint((coord, pointGeom) => {
          this.centerGeom = pointGeom;
          this.mapService.drawCircleByCenterAndRadius(pointGeom, this.radius, (circleGeom) => {
            let returnData = {
              type: this.searchSpatialType.radius,
              geometry: circleGeom,
              layerData: this.selectedLayer
            }
            this.onSpatialSearch.emit(returnData)
          })
        })
        break;
    }
  }

  onChangeRadius($event) {
    if (this.centerGeom && this.radius > 0) {
      this.mapService.drawCircleByCenterAndRadius(this.centerGeom, this.radius, (circleGeom) => {
        let returnData = {
          type: this.searchSpatialType.radius,
          geometry: circleGeom,
          layerData: this.selectedLayer
        }
        this.onSpatialSearch.emit(returnData)
      })
    }
  }

  clearSpatialSearch() {
    this.centerGeom = null;
    this.selectedSearchSpatialType = "";
    this.allSpatialQueryResults = [];
    this.mapService.clearSpatialQueryResults();
    this.mapService.resetDraw();
    this.mapService.clearSearchByRadiusGraphic();
  }

  refreshSpatialSearch() {
    this.centerGeom = null;
    this.onSelectSpatialType(this.selectedSearchSpatialType)
    this.allSpatialQueryResults = [];
    this.mapService.clearSpatialQueryResults();
    this.mapService.clearDraw();
    this.mapService.clearSearchByRadiusGraphic();
  }

  changeSpatialSearchType() {
    this.centerGeom = null;
    this.allSpatialQueryResults = [];
    this.mapService.clearSearchByRadiusGraphic();
    this.mapService.clearSpatialQueryResults();
    this.mapService.clearDraw();
  }

  onSpatialQueryResults($event) {
    this.isSearching = true;
    this.allResultIds = [];
    this.showingResults = [];
    this.allSpatialQueryResults = $event;

    for (let item of this.allSpatialQueryResults) {
      let id = item.Id.replace("{", "").replace("}", "").toLowerCase();
      this.allResultIds.push(id);
    }

    this.searchLayer = {
      code: this.selectedLayer.code,
      subCode: this.selectedLayer.subCode,
      name: this.selectedLayer.name
    } as LayerEditorModel;

    if (this.allResultIds.length > 0) {
      try {
        // console.log({ allresult: this.allResultIds, searchLayer: this.searchLayer })
        this.mapService.getSearchSpatialData(this.allResultIds, this.searchLayer).subscribe(rs => {
          this.isSearching = false;
          let result = rs as ApiReturnModel;
          // console.log({result: result});
          if (result.code == 0) {
            if (result.data.data) {
              for (let item of result.data.data) {
                let obj = this.resultDataProcessing(item);
                this.showingResults.push(obj);
              }
              // console.log(this.showingResults);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.toast.error(error.statusText);
        })
      } catch (error) {
        this.toast.error(error.statusText);
      }
    } else {
      this.isSearching = false;
      this.showingResults = [];
    }
  }

  exportSearchSpatialResults() {
    let searchLayer = {
      code: this.selectedLayer.code,
      subCode: this.selectedLayer.subCode,
      name: this.selectedLayer.name
    } as LayerEditorModel;

    if (this.allResultIds.length) {
      try {
        this.mapService.exportSearchSpatialDataToExcel(this.allResultIds, searchLayer).subscribe(rs => {
          Basic.exportExcel(rs, searchLayer.code);
        });
      } catch (error) {
        this.toast.error(error.statusText);
      }
    }
  }
  //#endregion
  resultDataProcessing(item) {
    // console.log(item);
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