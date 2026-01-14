import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  LayerFieldsModel,
  LayerGroupModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { MapClickedModel } from '@shared/models/global.model';
import {
  AddingMode,
  EditorWidgetConfig,
} from '../../shared/configs/editor-widget.config';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { HandmadeComponent } from './handmade/handmade.component';
import { WidgetSize } from '@app/pages/maps/data-management-hni-v2/shared/configs/widget-size.config';
import { Coordinate } from 'ol/coordinate';
import { SelectboxWSearchLayerComponent } from '@app/reused/selectbox-w-search-layer/selectbox-w-search-layer.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'editor-widget',
  templateUrl: './editor-widget.component.html',
  styleUrls: ['./editor-widget.component.scss'],
})
export class EditorWidgetComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SelectboxWSearchLayerComponent)
  selectboxWSearchLayerComponent: SelectboxWSearchLayerComponent;
  @ViewChild(HandmadeComponent) handmadeComponent: HandmadeComponent;

  @Input() set inputListLayers(value: LayerListModel[]) {
    this.listLayers = value?.filter(
      async (layer) => await this._checkPermission(layer, PermissionType.create)
    );
  }
  @Input() set layerGroupData(value: LayerGroupModel[]) {
    this._layerGroupData = value?.map((group) => {
      const validChildren = group.children.filter((layer) =>
        this._checkPermission(layer, PermissionType.create)
      );
      return { ...group, children: validChildren };
    });
  }
  get layerGroupData() {
    return this._layerGroupData;
  }

  @Output() onSelectLayer = new EventEmitter<object>();
  @Output() onClose = new EventEmitter();
  @Output() onSubmit = new EventEmitter<MapClickedModel>();
  @Output() onRefresh = new EventEmitter();
  @Output() onCancel = new EventEmitter();
  @Output() onSubmitInputCoordinate = new EventEmitter<Coordinate>();
  @Output() onSubmitImportExcel = new EventEmitter<object>();
  @Output() onReviewImportExcel = new EventEmitter<object>();

  //#endregion

  //#region Constant

  readonly WIDGET_SIZE = WidgetSize;

  readonly ADDING_MODE = AddingMode;

  //#endregion

  //#region Variable

  private _layerGroupData: LayerGroupModel[] = [];

  widgetSize: WidgetSize = WidgetSize.MD;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isHiddenEditorWidget: boolean = true;

  selectboxTitle: string = 'search-widget-selectbox_title';
  listLayers: LayerListModel[] = [];

  selectedLayer: LayerListModel;
  selectedLayerFields: LayerFieldsModel;
  selectedAddingMode: AddingMode = null;

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _pubSubService: PubSubService,
    private _userPermService: UserPermissionService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleToggleWidgetSize($event) {
    const size = $event as WidgetSize;
    this.widgetSize = size;
  }

  handleSelectLayer($event) {
    const layer = $event.data as LayerListModel;
    this.selectedAddingMode = null;
    this.selectedLayer = undefined;

    const hasPermission = this._checkPermission(layer, PermissionType.create);
    if (!hasPermission) {
      this._toastrService.error(
        'Bạn không quyền tạo mới đối với lớp dữ liệu ' + layer.name
      );
      return;
    }
    this.selectedLayer = layer;

    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode,
    });
    this._pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  handleSelectAddingMode($event) {
    const mode = $event as AddingMode;
    this.selectedAddingMode = mode;
    if (mode === EditorWidgetConfig.mode.handmade) {
      this.clearResultDrawCreate();
    }
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode,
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
    this.selectboxWSearchLayerComponent?.refresh();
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
    this.handleCancelContinueAdding();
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
    this.selectboxWSearchLayerComponent?.refresh();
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

  //#endregion

  //#region Method

  open() {
    this.selectboxWSearchLayerComponent?.refresh();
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

  private _checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermissionForMap(objClass, type);
  }

  //#endregion
}
