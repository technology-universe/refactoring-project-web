import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { EditorWidgetConfig } from '../../shared/configs/editor-widget.config';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import * as XLSX from 'xlsx';
import { AuthService } from '@core/services/auth/auth.service';
import { ExportResultModalComponent } from '../../shared/components/export-result-modal/export-result-modal.component';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import { ActionType } from '@app/core/map-ol/enums/actionType';

@Component({
  selector: 'editor-widget',
  templateUrl: './editor-widget.component.html',
  styleUrls: ['./editor-widget.component.scss']
})
export class EditorWidgetComponent implements OnInit {

  //#region Input, Output

  @Input() set inputListLayers(value: LayerListModel[]) {
    this.listLayers = value;
    if (!value) return;
    for (const layer of value) {
      if (!this.checkPermission(layer, this._permissionCreateType))
        this.listLayers = Basic.removeObj(this.listLayers, layer);
    }
  }

  @Output() onSelectLayer = new EventEmitter<object>();
  @Output() onClose = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();
  @Output() onSubmitInputCoordinates = new EventEmitter<object>();
  @Output() onReviewImportFeature = new EventEmitter<object>();

  @ViewChild(SelectboxWSearchComponent) selectboxWSearchComponent;
  @ViewChild(ExportResultModalComponent) exportResultModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  _permissionCreateType: PermissionType = PermissionType.create;

  _widgetSize: string = "md";

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHiddenEditorWidget: boolean = true;

  selectboxTitle: string = "search-widget-selectbox_title";
  listLayers: LayerListModel[] = [];

  addingMode = EditorWidgetConfig.mode;
  selectedLayer: LayerListModel;
  selectedLayerFields: any;
  selectedAddingMode: string = "";

  isAdding: boolean = false;
  isContinueAdding: boolean = false;
  isFillInputAddingMode: boolean = false;
  addingData: any;
  distWard: any;

  fileUpload: any;
  excelFileData: any;
  isDisabledSubmitImport: boolean = true;

  isAddingDataByExcel: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    public authService: AuthService,
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private toast: ToastrService,
    private mapService: MapService,
    private mapOLService: MapServiceOL,
    private userPermService: UserPermissionService
  ) {
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void { }

  //#endregion

  //#region Event

  handleToggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  handleSelectLayerForEditor($event) {
    this.selectedAddingMode = "";
    this.fileUpload = null;
    this.excelFileData = null;
    this.selectedLayer = $event.data as LayerListModel;
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode
    });
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  handleSelectAddingType(mode: string) {
    this.selectedAddingMode = mode;
    if (mode == EditorWidgetConfig.mode.handmade) {
      this.addingByHandmade();
    }
    if (mode == EditorWidgetConfig.mode.import) {
      this.addingByImportExcel();
    }
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode
    });
  }

  handleSubmitAdd() {
    // if (this.selectedLayer.shapeType === "Polygon") {
    //   this.mapService.checkComplexPolygon(this.addingData[0], (isComplex) => {
    //     if (isComplex) this.toast.error(this.translate.instant("editor-widget-error_polygon_complex"));
    //     else this.onAction.emit({
    //       data: this.addingData,
    //       distWard: this.distWard,
    //       type: "submit"
    //     })
    //   })
    // }
    // else this.onAction.emit({
    //   data: this.addingData,
    //   distWard: this.distWard,
    //   type: "submit"
    // })
  }

  handleRefreshAdd() {
    // this.isAddingFeature = false;
    // this.addingData = null;

    // this.onAction.emit({
    //   type: "refresh"
    // })
  }

  handleCancelAdd() {
    // this.isAddingFeature = false;
    // this.selectedAddingMode = "";
    // this.addingData = null;
    // this.selectedLayer = null;
    // this.selectboxWSearchComponent.refresh();
    // this.onAction.emit({ type: ActionType.CANCEL })
  }

  handleContinueAdding() {
    this.isContinueAdding = false;
    this.handleRefreshAdd();
  }

  handleCancelContinueAdding() {
    this.selectedAddingMode = "";
    this.isContinueAdding = false;
    this.handleCancelAdd();
  }

  // handleSubmitFillingCoordinates(coord) {
  //   this.onInputCoordinates.emit(coord);
  // }

  handleInputCoordinates($event) {
    this.onSubmitInputCoordinates.emit($event);
  }

  handleFillInput() {
    this.isFillInputAddingMode = true;
  }

  handleHideFillInput() {
    this.isFillInputAddingMode = false;
  }

  handleReviewImportExcel($event) {
    const data = $event;
    this.onReviewImportFeature.emit(data);
  }

  handleRefreshInputData($event) {
    this.addingData = null;
    this.distWard = null;
    this.isAdding = false;
    this.isContinueAdding = false;
    this.onAction.emit({ type: ActionType.REFRESH });
  }

  handleCancelInputData($event) {
    this.selectedAddingMode = "";
    this.addingData = null;
    this.selectedLayer = null;
    this.selectboxWSearchComponent.refresh();
    this.onAction.emit({ type: ActionType.CANCEL });
  }

  handleSubmitInputData($event) {
    this.onAction.emit({
      data: this.addingData,
      distWard: this.distWard,
      type: ActionType.SUBMIT,
    })
    // if (this.selectedLayer.shapeType === "Polygon") {
    //   this.mapService.checkComplexPolygon(this.addingData[0], (isComplex) => {
    //     if (isComplex) this.toast.error(this.translate.instant("editor-widget-error_polygon_complex"));
    //     else this.onAction.emit({
    //       data: this.addingData,
    //       distWard: this.distWard,
    //       type: ActionType.SUBMIT,
    //     })
    //   })
    // }
    // else this.onAction.emit({
    //   data: this.addingData,
    //   distWard: this.distWard,
    //   type: ActionType.SUBMIT,
    // })
  }

  handleClearImportExcel($event) {
    this.onAction.emit({ type: ActionType.CANCEL });
  }

  handleCancelImportExcel($event) {    
    this.selectedLayer = null;
    this.selectboxWSearchComponent.refresh();
    this.onAction.emit({ type: ActionType.CANCEL })
  }

  //#endregion

  //#region Data

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
  }

  //#endregion

  //#region Method

  open() {
    this.selectboxWSearchComponent.refresh();
    this._widgetSize = 'md';
    this.isHiddenEditorWidget = false;
  }

  close() {
    this.isHiddenEditorWidget = true;
    this.handleCancelAdd();
    this.clearReviewImportDataLayer();
    this.onClose.emit();
  }

  subscribeDrawEnd(data) {
    this.addingFeature(data);
  }

  addingFeature(data) {
    this.isFillInputAddingMode = false;
    this.isAdding = true;
    this.addingData = data.coord;
    this.distWard = data.distWard;
  }

  addingSuccess() {
    this.addingData = null;
    this.distWard = null;
    this.isContinueAdding = true;
    this.isAdding = false;
  }

  addingByHandmade() {
    this.isFillInputAddingMode = false;
    this.isAdding = false;
    this.isContinueAdding = false;
  }

  addingByImportExcel() {
    this.isDisabledSubmitImport = true;
    this.fileUpload = null;
    this.mapService.resetDraw();
  }

  isValidDistWard() {
    if (this.selectedLayer.shapeType === 'Point') {
      if (!this.distWard.district || (this.distWard.district && !this.distWard.district.name)) return false;
    }
    return true;
  }

  clearReviewImportDataLayer() {
    // this.mapService.clearImportExcelData();
  }

  //#endregion
}