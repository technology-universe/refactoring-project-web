import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
import { Constant } from '@core/constant/api-main/Constant';

@Component({
  selector: 'layer-list',
  templateUrl: './layer-list.component.html',
  styleUrls: ['./layer-list.component.scss']
})
export class LayerListComponent implements OnInit {
  /******************************
   **Component hiển thị đồng bộ**
   **giao diện của layerlist*****
   ******************************/
  @Output() onChecked = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  searchKey: string = "";
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  listLayers: LayerListModel[] = [];
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  isCollapseZoningLayer: boolean = false;

  apiUrl = environment.MAIN_API_URL;

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private toast: ToastrService) {
    //subcribes when search select layer and turn layer visible
    this.pubSubService.onSelectLayerSubjectEvent.subscribe(data => {
      let objData = data as LayerListModel;
      this.toggleLayer(objData, true);
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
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

  open() {
    this.isHiddenLayerList = false;
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  initCheckbox(item) {
    return Basic.isArrayIncludesObject(this.selectedLayers, item)
  }

  toggleAllLayer(data: LayerListModel[], isVisible: boolean) {
    this.selectedLayers = [];
    for (let item of data) {
      if (isVisible) {
        this.selectedLayers.push(item.id);
      } else {
        this.selectedLayers = Basic.removeObj(this.selectedLayers, item)
      }
    }
    this.isCheckAll = isVisible;
    this.onChecked.emit({
      type: "all",
      data: this.listLayers,
      checked: isVisible
    })
  }

  toggleLayer(data: LayerListModel, isVisible: boolean) {
    // console.log({toggleLayer: data, isVisible});
    if (isVisible) {
      this.selectedLayers.push(data.id);
    } else {
      this.selectedLayers = Basic.removeData(this.selectedLayers, data.id)
    }
    this.onChecked.emit({
      type: "single",
      data: [data],
      checked: isVisible
    })
    this.isCheckAll = this.isCheckAllLayer();
  }

  isCheckAllLayer() {
    let data = [] as string[];
    for (let item of this.listLayers) {
      data.push(item.id)
    }
    return data.every(v => this.selectedLayers.includes(v));
  }

  collapseDataLayer() {
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  collapseZoningLayer() {
    this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
  }

  getSelectedLayers() {
    return this.listLayers;
  }

}
