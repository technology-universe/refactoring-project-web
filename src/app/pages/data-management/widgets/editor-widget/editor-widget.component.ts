import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';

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

   selectboxTitle: string = "search-widget-selectbox_title";
   listLayers: LayerListModel[] = [];

   selectedLayer: LayerListModel;
   selectedLayerFields: any;

   isAddingFeature: boolean = false;
   isContinueAdding: boolean = false;
   isFillInput: boolean = false;
   addingData: any;
   distWard: any;

   constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService, private mapService:MapService) { 
   }
 
   ngOnInit(): void {
     this.loadData();
   }
 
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
 
   open(){
     this.isHiddenEditorWidget = false;
   }
 
   close(){
     this.isHiddenEditorWidget = true;
     this.cancelAdd();
     this.onClose.emit();
   }

   onSelectLayerForEditor($event){
    this.isFillInput = false;
    this.isAddingFeature = false;
    this.isContinueAdding = false;
    this.selectedLayer = $event.data as LayerListModel;
    this.onSelectLayer.emit(this.selectedLayer);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onAddingFeature(data){
    this.isFillInput = false;
    this.isAddingFeature = true;
    this.addingData = data.coord;
    this.distWard = data.distWard;
  }

  submitAdd(){
    this.onAction.emit({
      data: this.addingData,
      distWard: this.distWard,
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
    this.loadData();
    this.selectedLayer = null;
    this.onAction.emit({
      type: "cancel"
    })
  }

  //#region continue adding after add success
  onAddingSuccess(){
    this.isContinueAdding = true;
    this.isAddingFeature = false;
  }

  continueAdding(){
    this.isContinueAdding = false;
    this.refreshAdd();
  }

  cancelContinueAdding(){
    this.isContinueAdding = false;
    this.cancelAdd();
  }
  //#endregion

  //#region filling coordinates to add
  submitFillingCoordinates(coord){
    let data = [parseFloat(coord.longitude), parseFloat(coord.latitude)];
    let geom = this.mapService.getGeometryFromCoordinates(data);
    this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
      let result = {
        distWard: e,
        coord: data
      }
      this.onAddingFeature(result);
    })
  }

  onFillInput(){
    this.isFillInput = true;
  }

  hideFillInput(){
    this.isFillInput = false;
  }
  //#endregion
}