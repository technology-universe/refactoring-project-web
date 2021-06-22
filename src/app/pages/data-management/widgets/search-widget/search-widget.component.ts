import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxComponent } from '@reused/selectbox/selectbox.component';
import { SearchService } from '../../shared/services/search.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';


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
   listLayers: LayerListModel[] = [];

   searchKey: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";
   showingResults: any = [];
   allResults: any = [];

   selectedLayer: LayerListModel;
   selectedLayerFields: any;

   page: number = 1;
   pageSize: number = 10;
   sort: string = "asc";
   sortBy: string = "objectid";
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private searchService: SearchService, private toast:ToastrService) { 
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
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerFields = result.data;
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
  //#endregion

  //#region Search
  onSelectLayer(typeOfSearch, $event){
    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    let subCode = this.selectedLayer.subCode ? this.selectedLayer.subCode : "";
    this.getLayerFields(this.selectedLayer.code, subCode);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onKeyUpSearch($event){
    this.searchKey = $event.search_string;
  }

  submitSearch(){
    try {
      this.searchService.searchListPaging(this.selectedLayer.code, this.selectedLayer.subCode, this.page, this.sort, this.sortBy, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingResults = result.data.content;
          this.searchAll();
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

  searchAll(){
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

  changePage($event){
    this.page = $event as number;
    this.submitSearch();
  }
 
}