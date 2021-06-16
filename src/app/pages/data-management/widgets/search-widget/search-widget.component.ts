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
   @Output() onClickSearchRow = new EventEmitter<object>();
   @ViewChild('tabset') tabset;
   @ViewChild(SelectboxComponent) _selectbox;

   scrollbarConfig: PerfectScrollbarConfigInterface = {};
   isHiddenSearchWidget: boolean = true;
   listLayers: LayerListModel[] = []
   selectedLayer: LayerListModel;
   searchKey: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";
   showingResults: any = [];
   allResults: any = [];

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
 
   loadData(){
     this.listLayers = this.layerListService.getListLayers("");
   }
 
   open(){
     this.isHiddenSearchWidget = false;
   }
 
   close(){
     this.isHiddenSearchWidget = true;
   }

   checkType(value){
    return typeof value;
  }

   onSelectLayer($event){
    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
   }

   search($event){
    this.searchKey = $event.search_string;
   }

   submitSearch(){
    try {
      this.searchService.searchListPaging(this.selectedLayer.id, this.page, this.sort, this.sortBy, this.searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingResults = result.data.content;
          console.log(this.showingResults)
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
      this.searchService.searchAll(this.selectedLayer.id, this.searchKey).subscribe(rs => {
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
    console.log(this.page)
    this.submitSearch();
   }
 
}