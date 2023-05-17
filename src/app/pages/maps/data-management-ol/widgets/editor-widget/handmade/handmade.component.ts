import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { MapClickedModel } from '@app/shared/models/global.model';
import { Coordinate } from 'ol/coordinate';
import { GlobalVariables } from '@app/core/constant/global-variables';

@Component({
  selector: 'handmade',
  templateUrl: './handmade.component.html',
  styleUrls: ['./handmade.component.scss']
})
export class HandmadeComponent implements OnInit {
  provinceName = GlobalVariables.provinceName;
  //#region Input, Output

  @Input() set inputSelectedLayer(value: LayerListModel) {
    this.selectedLayer = value;
  }

  @Output() onRefresh = new EventEmitter();
  @Output() onCancel = new EventEmitter();
  @Output() onSubmit = new EventEmitter<MapClickedModel>();
  @Output() onSubmitInputCoordinate = new EventEmitter<Coordinate>();

  //#endregion

  //#region Constant
  
  readonly DRAW_TYPE = {
    Point: DrawType.Point,
    Polygon: DrawType.Polygon,
  }

  //#endregion

  //#region Variable

  selectedLayer: LayerListModel;
  coordinateData: MapClickedModel;

  activeAddingConfirmBox: boolean = false;
  activeAddingContinueConfirmBox: boolean = false;
  activeInputCoordinateBox: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    public authService: AuthService,
    public translate: TranslateService,
  ) {
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void { }

  //#endregion

  //#region Event

  handleSubmitAdd() {
    this.onSubmit.emit(this.coordinateData);
  }

  handleRefreshAdd() {
    this.hideAllBox();
    this.onRefresh.emit();
  }

  handleCancelAdd() {
    this.hideAllBox();
    this.onCancel.emit();
  }

  handleContinueAdding() {
    this.hideAllBox();
    this.onRefresh.emit();
  }

  handleCancelContinueAdding() {
    this.hideAllBox();
    this.onCancel.emit();
  }

  handleSubmitInputCoordinate($event) {
    const coordinate = $event as Coordinate;
    this.showAddingConfirmBox();
    this.onSubmitInputCoordinate.emit(coordinate);
  }

  handleToggleInputCoordinate($event) {
    const toggle = $event as boolean;
    this.activeInputCoordinateBox = toggle;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  setCoordinateData(data: MapClickedModel) {
    this.coordinateData = data;
  }

  showAddingConfirmBox() {
    this.coordinateData = null;
    this.activeInputCoordinateBox = false;
    this.activeAddingConfirmBox = true;
    this.activeAddingContinueConfirmBox = false;
  }

  showAddingContinueConfirmBox() {
    this.coordinateData = null;
    this.activeInputCoordinateBox = false;
    this.activeAddingConfirmBox = false;
    this.activeAddingContinueConfirmBox = true;
  }

  showInputCoordinateBox() {
    this.coordinateData = null;
    this.activeInputCoordinateBox = true;
    this.activeAddingConfirmBox = false;
    this.activeAddingContinueConfirmBox = false;
  }

  hideAllBox() {
    this.coordinateData = null;
    this.activeInputCoordinateBox = false;
    this.activeAddingConfirmBox = false;
    this.activeAddingContinueConfirmBox = false;
  }

  isValidDistWard() {
    if (this.selectedLayer.shapeType !== DrawType.Point) return true;
    return Boolean(this.coordinateData?.district?.name);
  }

  //#endregion

}