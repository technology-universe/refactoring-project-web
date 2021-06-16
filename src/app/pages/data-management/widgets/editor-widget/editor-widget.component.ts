import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'editor-widget',
  templateUrl: './editor-widget.component.html',
  styleUrls: ['./editor-widget.component.scss']
})
export class EditorWidgetComponent implements OnInit {
/******************************
   **Component hiển thị đồng bộ**
   **giao diện của layerlist*****
   ******************************/ 
   @Output() onAddFeature = new EventEmitter<object>();
   @Output() onClose = new EventEmitter<object>();

   scrollbarConfig: PerfectScrollbarConfigInterface = {};
   content: string = "";
   searchKey: string = "";
   isHiddenLayerList: boolean = true;
   isCheckAll: boolean = false;
   listLayers: LayerListModel[] = []
   selectedLayers: string[] = [];
   isCollapseDataLayer: boolean = false;
   isCollapseZoningLayer: boolean = false;
   
   constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService) { 
   }
 
   ngOnInit(): void {
     this.loadData(this.searchKey);
   }
 
   loadData(searchKey){
     this.listLayers = this.layerListService.getListLayers(searchKey);
   }
 
   open(){
     this.isHiddenLayerList = false;
   }
 
   close(){
     this.isHiddenLayerList = true;
     this.onClose.emit();
   }
 
   initCheckbox(item){
     return Basic.isArrayIncludesObject(this.selectedLayers, item)
   }
 
   toggleAllLayer(data: LayerListModel[], isVisible: boolean){
     this.selectedLayers = [];
     for (let item of data){
       if (isVisible){
         this.selectedLayers.push(item.id);      
       } else {
         this.selectedLayers = Basic.removeObj(this.selectedLayers, item)
       }
     }
     this.isCheckAll = isVisible;
     this.onAddFeature.emit({
       type: "all",
       data: this.listLayers,
       checked: isVisible
     })
   }
 
   toggleLayer(data: LayerListModel, isVisible: boolean){
     if (isVisible){
       this.selectedLayers.push(data.id);      
     } else {
       this.selectedLayers = Basic.removeData(this.selectedLayers, data.id)
     }
     this.onAddFeature.emit({
       type: "single",
       data: [data],
       checked: isVisible
     })
     this.isCheckAll = this.isCheckAllLayer();
   }
 
   isCheckAllLayer(){
     let data = [] as string[];
     for (let item of this.listLayers){
       data.push(item.id)
     }
     return data.every(v => this.selectedLayers.includes(v));
   }
 
   collapseDataLayer(){
     this.isCollapseDataLayer = !this.isCollapseDataLayer;
   }
 
   collapseZoningLayer(){
     this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
   }

}