import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '../../shared/services/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { environment } from '@env/environment';
// import { Constant } from '@core/constant/api-main/Constant';

@Component({
  selector: 'layer-list',
  templateUrl: './layer-list.component.html',
  styleUrls: ['./layer-list.component.scss'],
})
export class LayerListComponent implements OnInit {
  /******************************
   **Component hiển thị đồng bộ**
   **giao diện của layerlist*****
   ******************************/
  @Output() onChecked = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = '';
  searchKey: string = '';
  isHiddenLayerList: boolean = true;
  isCheckAll: boolean = false;
  listLayers: LayerListModel[] = [];
  selectedLayers: string[] = [];
  isCollapseDataLayer: boolean = false;
  isCollapseZoningLayer: boolean = false;

  apiUrl = environment.MAIN_API_URL;

  constructor(
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private layerListService: LayerListService,
    private toast: ToastrService
  ) {
    //subcribes when search select layer and turn layer visible
    this.pubSubService.onSelectLayerSubjectEvent.subscribe((data) => {
      let objData = data as LayerListModel;
      this.toggleLayer(objData, true);
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    try {
      this.layerListService.getList('name', 'asc', '').subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listLayers = result.data as LayerListModel[];
          } else {
            this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  open() {
    this.isHiddenLayerList = false;
  }

  close() {
    this.isHiddenLayerList = true;
    this.onClose.emit();
  }

  initCheckbox(item) {
    return Basic.isArrayIncludesObject(this.selectedLayers, item);
  }

  toggleAllLayer(data: LayerListModel[], isVisible: boolean) {
    this.selectedLayers = [];
    for (let item of data) {
      if (isVisible) {
        this.selectedLayers.push(item.id);
      } else {
        this.selectedLayers = Basic.removeObj(this.selectedLayers, item);
      }
    }
    this.isCheckAll = isVisible;
    this.onChecked.emit({
      type: 'all',
      data: this.listLayers,
      checked: isVisible,
    });
  }

  toggleLayer(data: LayerListModel, isVisible: boolean) {
    if (isVisible) {
      this.selectedLayers.push(data.id);
    } else {
      this.selectedLayers = Basic.removeData(this.selectedLayers, data.id);
    }
    this.onChecked.emit({
      type: 'single',
      data: [data],
      checked: isVisible,
    });
    this.isCheckAll = this.isCheckAllLayer();
  }

  isCheckAllLayer() {
    return this.listLayers.every((layer) =>
      this.selectedLayers.includes(layer.id)
    );
  }

  collapseDataLayer() {
    this.isCollapseDataLayer = !this.isCollapseDataLayer;
  }

  collapseZoningLayer() {
    this.isCollapseZoningLayer = !this.isCollapseZoningLayer;
  }

  getAllLayers() {
    return this.listLayers;
  }

  getSelectedLayers() {
    // this.selectedLayers.filter((item, index) => this.selectedLayers.indexOf(item) === index);
    this.selectedLayers = this.selectedLayers.reduce(
      (unique, item) => (unique.includes(item) ? unique : [...unique, item]),
      []
    );
    for (let i = 0; i < this.selectedLayers.length; i++) {
      if (this.selectedLayers[i] === this.selectedLayers[i + 1]) {
        this.selectedLayers.splice(i, 1);
      }
    }
    return this.selectedLayers;
  }

  getSelectedLayersStage() {
    let listLayer = [];
    this.listLayers.forEach((layer) => {
      for (let i = 0; i < this.selectedLayers.length; i++) {
        if (layer.id === this.selectedLayers[i]) {
          listLayer.push(layer);
        }
      }
    });
    return listLayer;
  }
}
