import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxComponent } from '@reused/selectbox/selectbox.component';
import { SearchService } from '../../shared/services/search.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { SearchWidgetConfig } from './search-widget.config';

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
   @Output() onClickSearchRow = new EventEmitter<object>();
   @ViewChild('tabset') tabset;
   @ViewChild(SelectboxComponent) _selectbox;

   scrollbarBody: PerfectScrollbarConfigInterface =  {};
   scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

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

   // Search Attributes
   searchKey: string = "";
   searchKeyForDownload: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";

  //Search Spatial
   selectedSearchSpatialType: string = "";
   searchSpatialType = SearchWidgetConfig.typeOfSearchSpatial;
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private searchService: SearchService, private toast:ToastrService, private mapService: MapService) { 
  }
 
  ngOnInit(): void {
     this.loadData();
  }
  //#region Main Func
  loadData(){
    try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  changeTab($event){
    this.selectedLayer = null;
    this.selectedSearchSpatialType = "";
    this.searchKey = "";
    this.searchKeyForDownload = "";
    this.showingResults = [];
    this.allResults = [];
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerFields = result.data as LayerFieldsModel[];
          console.log(this.selectedLayerFields)
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
 
  open(){
     this.isHiddenSearchWidget = false;
  }
 
  close(){
     this.isHiddenSearchWidget = true;
     this.onClose.emit();
  }

  checkType(value){
    return typeof value;
  }

  rowClick(data) {
    this.onClickSearchRow.emit(data);
  }

  onSelectLayer(typeOfSearch, $event){
    if (typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes) this.isSearchAttributes = true;
    else this.isSearchAttributes = false;
    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    this.getLayerFields(this.selectedLayer.code, this.selectedLayer.subCode);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  changePage($event){
    this.page = $event as number;
    if (this.isSearchAttributes) {
      this.submitSearchAttributes();
    } else {
      //call func search spatial
    }
  }

  downloadExcel(){
    try {
      this.mapService.downloadFeatureFromLayer(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKeyForDownload).subscribe(rs => {
        Basic.exportExcel(rs, this.selectedLayer.code);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }  
  }
  //#endregion

  //#region Search Attributes
  onKeyUpSearch($event){
    this.searchKey = $event.search_string;
  }

  submitSearchAttributes(){
    try {
      this.searchKeyForDownload = this.searchKey;
      this.searchService.searchListPaging(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingResults = result.data.content;
          this.searchAttributesAll();
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  searchAttributesAll(){
    try {
      this.searchService.searchAll(this.selectedLayer.code, this.selectedLayer.subCode, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allResults = result.data;
        } else {
          this.toast.error(result.message);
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
    this.selectedSearchSpatialType =  type;
    switch (this.selectedSearchSpatialType) {
      case this.searchSpatialType.rectangle:
        
        break;
        
      case this.searchSpatialType.circle:
        
        break;
      
      case this.searchSpatialType.lasso:
        
        break;
    }
  }

  //#endregion
 
}