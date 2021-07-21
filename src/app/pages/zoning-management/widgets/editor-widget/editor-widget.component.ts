import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';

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
   addingData: any;

   apiUrl = environment.MAIN_API_URL;

   constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService) { 
   }
 
   ngOnInit(): void {
     this.loadData();
   }
 
   loadData(){
    let listLayers = [
      {
        code: "ITPIndustrialCluster",
        createdAt: null,
        funcModuleCode: "FMITDA",
        hasPerm: 1,
        hasShape: 1,
        iconUrl: "/assets/icon-layer/png/khu-cong-nghiep.png",
        id: "8dd7ff73-ac71-4d37-81aa-34f9f4b23061",
        layerUrl: "https://113.161.160.168:6444/arcgis/rest/services/ZoningManagement/AllDataLayers/FeatureServer/1",
        //layerUrl: this.apiUrl + Constant.ZONING_INDUSTRIAL_CLUSTER_MAP,
        name: "Cụm công nghiệp",
        nameEn: "Industrial Cluster",
        shapeType: "Polygon",
        subCode: null
      },
      {
        code: "ITPIndustrialPark",
        createdAt: null,
        funcModuleCode: "FMITDA",
        hasPerm: 1,
        hasShape: 1,
        iconUrl: "/assets/icon-layer/png/cum-cong-nghiep.png",
        id: "b8c50923-c595-450d-ada3-08d92f05ec5a",
        layerUrl: "https://113.161.160.168:6444/arcgis/rest/services/ZoningManagement/AllDataLayers/FeatureServer/0",
        //layerUrl: this.apiUrl + Constant.ZONING_INDUSTRIAL_PARK_MAP,
        name: "Khu công nghiệp",
        nameEn: "Industrial Park",
        shapeType: "Polygon",
        subCode: null
      },
      {
        code: "ITPMarket",
        createdAt: null,
        funcModuleCode: "FMITDA",
        hasPerm: 1,
        hasShape: 1,
        iconUrl: "/assets/icon-layer/png/cho.png",
        id: "5cbc5138-40ee-4432-ada4-08d92f05ec5a",
        layerUrl: "https://113.161.160.168:6444/arcgis/rest/services/ZoningManagement/AllDataLayers/FeatureServer/2",
        //layerUrl: this.apiUrl + Constant.ZONING_INDUSTRIAL_PARK_MAP,
        name: "Chợ",
        nameEn: "Market",
        shapeType: "Point",
        subCode: null
      },
      {
        code: "ITPMall",
        createdAt: null,
        funcModuleCode: "FMITDA",
        hasPerm: 1,
        hasShape: 1,
        iconUrl: "/assets/icon-layer/png/trung-tam-th%C6%B0%C6%A1ng-mai.png",
        id: "f08b97f4-e6f4-41ab-ad9f-08d92f05ec5a",
        layerUrl: "https://113.161.160.168:6444/arcgis/rest/services/ZoningManagement/AllDataLayers/FeatureServer/3",
        //layerUrl: this.apiUrl + Constant.ZONING_INDUSTRIAL_PARK_MAP,
        name: "Trung tâm thương mại",
        nameEn: "Shopping mall",
        shapeType: "Point",
        subCode: null
      }
    ]

    this.listLayers = listLayers as LayerListModel[];

   }
 
   open(){
     this.isHiddenEditorWidget = false;
   }
 
   close(){
     this.isHiddenEditorWidget = true;
     this.onClose.emit();
   }

   onSelectLayerForEditor($event){
    console.log($event)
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
    this.loadData();
    this.selectedLayer = null;
    this.onAction.emit({
      type: "cancel"
    })
  }
}