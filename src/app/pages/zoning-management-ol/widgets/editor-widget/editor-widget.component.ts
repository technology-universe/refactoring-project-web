import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '../../shared/services/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, MapClickedModel } from '@shared/models/global.model';
import { environment } from '@env/environment';
import { SelectboxWSearchComponent } from '../selectbox-w-search/selectbox-w-search.component';
import { GlobalVariables } from '@app/core/constant/global-variables';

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
  @ViewChild(SelectboxWSearchComponent) _selectboxWSearch;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isHiddenEditorWidget: boolean = true;
  provinceName = GlobalVariables.provinceName();

  selectboxTitle: string = "search-widget-selectbox_title";
  listLayers: LayerListModel[] = [];

  selectedLayer: LayerListModel;
  selectedLayerFields: any;

  isAddingFeature: boolean = false;
  isContinueAdding: boolean = false;
  addingData: MapClickedModel;
  coordShow: string = '';
  messageError: string = '';
  apiUrl = environment.MAIN_API_URL;

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private toast: ToastrService) {
  }

  ngOnInit(): void {
    //this.loadData();
  }

  // loadData() {
  //   try {
  //     this.layerListService.getList("name", "asc", "").subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.listLayers = result.data as LayerListModel[];
  //       } else {
  //         this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.message);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.message);
  //   }
  // }

  open(layers: LayerListModel[]) {
    this.isHiddenEditorWidget = false;
    this.isContinueAdding = false;
    this._selectboxWSearch.refresh();
    this.listLayers = layers;
    // this.loadData();
    this.selectboxTitle = "search-widget-selectbox_title";
  }

  close() {
    this.isHiddenEditorWidget = true;
    this.cancelAdd();
    this.onClose.emit();
  }

  onSelectLayerForEditor($event) {
    this.isAddingFeature = false;
    this.addingData = null;
    this.selectedLayer = $event.data as LayerListModel;
    this.onSelectLayer.emit(this.selectedLayer);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onAddingFeature(data: MapClickedModel, messageError: string) {
    this.isAddingFeature = true;
    this.addingData = data;
    this.messageError = messageError;
    this.coordShow = this.addingData.shape.coordinates[0] + "," + this.addingData.shape.coordinates[1];
  }

  submitAdd() {
    this.onAction.emit({
      type: "submit"
    })
  }

  refreshAdd() {
    this.isAddingFeature = false;
    this.addingData = null;

    this.onAction.emit({
      type: "refresh"
    })
  }

  cancelAdd() {
    this.isAddingFeature = false;
    this.addingData = null;
    // this.loadData();
    this.selectedLayer = null;
    this.onAction.emit({
      type: "cancel"
    })
  }

  //#region continue adding after add success
  onAddingSuccess() {
    this.isContinueAdding = true;
    this.isAddingFeature = false;
  }

  continueAdding() {
    this.isContinueAdding = false;
    this.refreshAdd();
  }

  cancelContinueAdding() {
    this.isContinueAdding = false;
    this.cancelAdd();
  }
  //#endregion
}