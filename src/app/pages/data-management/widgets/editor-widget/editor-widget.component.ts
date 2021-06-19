import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';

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
   @Output() onSelectLayer = new EventEmitter<object>();
   @Output() onClose = new EventEmitter<object>();
   @Output() onAction = new EventEmitter<object>();

   scrollbarConfig: PerfectScrollbarConfigInterface = {};
   isHiddenEditorWidget: boolean = true;

   searchKey: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";
   listLayers: LayerListModel[] = [];

   selectedLayer: LayerListModel;
   selectedLayerFields: any;

   isAddingFeature: boolean = false;
  addingData: any;

   constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService) { 
   }
 
   ngOnInit(): void {
     this.loadData(this.searchKey);
   }
 
   loadData(searchKey){
     this.listLayers = this.layerListService.getListLayers(searchKey);
   }
 
   open(){
     this.isHiddenEditorWidget = false;
   }
 
   close(){
     this.isHiddenEditorWidget = true;
     this.onClose.emit();
   }

   onSelectLayerForEditor($event){
    this.selectedLayer = $event.data as LayerListModel;
    this.onSelectLayer.emit(this.selectedLayer);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onAddingFeature(data){
    this.isAddingFeature = true;
    this.addingData = data;
  }

  submitAdd(){
    this.onAction.emit({
      type: "submit"
    })
  }

  refreshAdd(){
    this.isAddingFeature = false;
    this.addingData = null;

    this.onAction.emit({
      type: "refresh"
    })
  }

  cancelAdd(){
    this.isAddingFeature = false;
    this.addingData = null;
    this.loadData(this.searchKey);
    this.selectedLayer = null;
    this.onAction.emit({
      type: "cancel"
    })
  }
}