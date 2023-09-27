import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { MapClickedModel } from '@shared/models/global.model';
import { AddingMode, EditorWidgetConfig } from '../../shared/configs/editor-widget.config';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { AuthService } from '@core/services/auth/auth.service';
import { HandmadeComponent } from './handmade/handmade.component';
import { WidgetSize } from '@app/pages/maps/data-management-ol/shared/configs/widget-size.config';
import { Coordinate } from 'ol/coordinate';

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
    this.listLayers.forEach(async layer => {
      if (!(await this.checkPermission(layer, PermissionType.create)))
        this.listLayers = Basic.removeObj(this.listLayers, layer);
    });
  }

  @Output() onSelectLayer = new EventEmitter<object>();
  @Output() onClose = new EventEmitter();
  @Output() onSubmit = new EventEmitter<MapClickedModel>();
  @Output() onRefresh = new EventEmitter();
  @Output() onCancel = new EventEmitter();
  @Output() onSubmitInputCoordinate = new EventEmitter<Coordinate>();
  @Output() onSubmitImportExcel = new EventEmitter<object>();
  @Output() onReviewImportExcel = new EventEmitter<object>();

  @ViewChild(SelectboxWSearchComponent) selectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild(HandmadeComponent) handmadeComponent: HandmadeComponent;

  //#endregion

  //#region Constant
  
  readonly WIDGET_SIZE = {
    MD: WidgetSize.MD,
    LG: WidgetSize.LG,
  };

  readonly ADDING_MODE = {
    Handmade: AddingMode.Handmade,
    ImportExcel: AddingMode.ImportExcel,
  }

  //#endregion

  //#region Variable

  widgetSize: WidgetSize = WidgetSize.MD;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isHiddenEditorWidget: boolean = true;

  selectboxTitle: string = "search-widget-selectbox_title";
  listLayers: LayerListModel[] = [];
  
  selectedLayer: LayerListModel;
  selectedLayerFields: LayerFieldsModel;
  selectedAddingMode: AddingMode = null;

  //#endregion

  //#region Constructor

  constructor(
    public authService: AuthService,
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private userPermService: UserPermissionService
  ) {
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void { }

  //#endregion

  //#region Event

  handleToggleWidgetSize($event) {
    const size = $event as WidgetSize;
    this.widgetSize = size;
  }

  handleSelectLayer($event) {
    this.selectedAddingMode = null;
    this.selectedLayer = $event.data as LayerListModel;
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode
    });
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  handleSelectAddingMode($event) {
    const mode = $event as AddingMode;
    this.selectedAddingMode = mode;
    if (mode === EditorWidgetConfig.mode.handmade) {
      this.clearResultDrawCreate();
    }
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode
    });
  }

  handleContinueAdding() {
    this.clearResultDrawCreate();
    this.onRefresh.emit();
  }

  handleCancelContinueAdding() {
    this.selectedAddingMode = null;
    this.selectedLayer = null;
    this.clearResultDrawCreate();
    this.selectboxWSearchComponent?.refresh();
    this.onCancel.emit();
  }

  handleSubmitInputCoordinateHandmade($event) {
    const coordinate = $event as Coordinate;
    this.onSubmitInputCoordinate.emit(coordinate);
  }

  handleRefreshHandmade() {
    this.clearResultDrawCreate();
    this.onRefresh.emit();
  }

  handleCancelHandmade() {
    this.selectedAddingMode = null;
    this.selectedLayer = null;
    this.clearResultDrawCreate();
    this.selectboxWSearchComponent?.refresh();
    this.onCancel.emit();
  }

  handleSubmitHandmade($event) {
    const data = $event as MapClickedModel;
    this.onSubmit.emit(data);
  }

  handleClearImportExcel() {
    this.onCancel.emit();
  }

  handleCancelImportExcel() {
    this.selectedLayer = null;
    this.selectedAddingMode = null;
    this.selectboxWSearchComponent?.refresh();
    this.onCancel.emit();
  }

  handleSubmitImportExcel($event) {
    const data = $event;
    this.onSubmitImportExcel.emit(data);
  }

  handleReviewImportExcel($event) {
    const data = $event;
    this.onReviewImportExcel.emit(data);
  }

  //#endregion

  //#region Data

  async checkPermission(objClass: LayerListModel, type: PermissionType) {
    return await this.userPermService.checkPermissionForMap(objClass, type)
  }

  //#endregion

  //#region Method

  open() {
    this.selectboxWSearchComponent?.refresh();
    this.widgetSize = WidgetSize.MD;
    this.isHiddenEditorWidget = false;
  }

  close() {
    this.selectedLayer = null;
    this.selectedAddingMode = null;
    this.clearResultDrawCreate();
    this.isHiddenEditorWidget = true;
    this.onClose.emit();
  }

  clearResultDrawCreate() {
    this.handmadeComponent?.hideAllBox();
  }

  subscribeDrawEnd(data: MapClickedModel) {
    this.handmadeComponent?.showAddingConfirmBox();
    this.handmadeComponent?.setCoordinateData(data);
  }

  addingSuccess() {
    this.handmadeComponent?.showAddingContinueConfirmBox();
  }

  //#endregion
}