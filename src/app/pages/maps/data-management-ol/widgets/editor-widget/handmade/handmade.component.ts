import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'handmade',
  templateUrl: './handmade.component.html',
  styleUrls: ['./handmade.component.scss']
})
export class HandmadeComponent implements OnInit {

  //#region Input, Output

  @Input() set inputSelectedLayer(value: LayerListModel) {
    this.selectedLayer = value;
  }

  @Input() set inputAddingData(value: any) {
    this.addingData = value;
  }

  @Input() set inputDistWard(value: any) {
    this.distWard = value;
  }

  @Input() set inputIsAdding(value: boolean) {
    this.isAdding = value;
  }

  @Input() set inputIsContinueAdding(value: boolean) {
    this.isContinueAdding = value;
  }

  @Output() onRefresh = new EventEmitter<object>();
  @Output() onCancel = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onInputCoordinates = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  selectedLayer: LayerListModel;
  addingData: any;
  distWard: any;

  isAdding: boolean = false;
  isContinueAdding: boolean = false;
  isFillInputAddingMode: boolean = false;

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
    this.onSubmit.emit();
  }

  handleRefreshAdd() {
    this.onRefresh.emit();
  }

  handleCancelAdd() {
    this.onCancel.emit();
  }

  handleContinueAdding() {
    this.isContinueAdding = false;
    this.handleRefreshAdd();
  }

  handleCancelContinueAdding() {
    this.isContinueAdding = false;
    this.handleCancelAdd();
  }

  handleSubmitFillingCoordinates(coord) {
    this.isFillInputAddingMode = false;
    this.onInputCoordinates.emit(coord);
  }

  handleToggleFillInput($event) {
    this.isFillInputAddingMode = $event;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  isValidDistWard() {
    if (this.selectedLayer.shapeType === 'Point') {
      if (!this.distWard?.district || (this.distWard?.district && !this.distWard?.district.name)) return false;
    }
    return true;
  }

  //#endregion
}