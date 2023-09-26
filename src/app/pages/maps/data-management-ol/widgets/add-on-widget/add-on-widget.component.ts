import {
  Component,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MeasureType } from '@app/core/map-ol/enums/measureType';
import { CaptureType } from '@app/core/map-ol/enums/capture-type';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { environment } from '@env/environment';

@Component({
  selector: 'add-on-widget',
  templateUrl: './add-on-widget.component.html',
  styleUrls: ['./add-on-widget.component.scss'],
})
export class AddOnWidgetComponent {
  //#region Input, Output

  @ViewChild('productInfoModal') modal: any;

  @Input() set isCapturing(value: boolean) {
    if (value) {
      this.currentCaptureAction = null;
    }
    this._isCapturing = value ?? false;
  }
  get isCapturing(): boolean {
    return this._isCapturing;
  }

  @Output() onCapture = new EventEmitter<string>();
  @Output() onMeasure = new EventEmitter<string>();
  @Output() onZoom = new EventEmitter<number>();
  @Output() onGoToHome = new EventEmitter<number[]>();
  @Output() onTrackPosition = new EventEmitter<boolean>();

  //#endregion

  //#region Constant

  readonly INFORMATION = environment.INFORMATION;
  readonly MEASURE_TYPE = MeasureType;
  readonly CAPTURE_TYPE = CaptureType;

  //#endregion

  //#region Variable

  private _isCapturing: boolean = false;

  closeResult: string;
  modalReference: NgbModalRef;
  provinceName = GlobalVariables.provinceName;

  isLocate: boolean = false;
  isShowMeasureTool: boolean = false;
  isShowCaptureTool: boolean = false;
  currentMeasureAction: MeasureType = null;
  currentCaptureAction: CaptureType = null;

  //#endregion

  //#region Constructor

  constructor(private modalService: NgbModal) {}

  //#endregion

  //#region Lifecycle Hook

  //#endregion

  //#region Event

  handleLocate() {
    this.isLocate = true;
    this.onTrackPosition.emit(this.isLocate);
  }

  handleCancelLocate() {
    this.isLocate = false;
    this.onTrackPosition.emit(this.isLocate);
  }

  handleBackToHome() {
    this.onGoToHome.emit();
  }

  handleSetZoomMap(unit) {
    if (unit === 'up') {
      this.onZoom.emit(1);
    } else if (unit === 'down') {
      this.onZoom.emit(-1);
    }
  }

  handleOpenIntroInfoModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: 'md',
    });
  }

  handleCloseIntroInfoModal() {
    this.modalReference?.close();
  }

  handleToggleCaptureWidget() {
    this.isShowCaptureTool = !this.isShowCaptureTool;
    if (!this.isShowCaptureTool) {
      this.abortCaptureWidget();
    }
  }

  handleToggleMeasurementWidget() {
    this.isShowMeasureTool = !this.isShowMeasureTool;
    if (!this.isShowMeasureTool) {
      this.abortMeasurementWidget();
      this.onMeasure.emit(MeasureType.Delete);
    }
  }

  handleChooseActionMeasure(action: MeasureType) {
    if (action !== MeasureType.Refresh) this.currentMeasureAction = action;
    this.onMeasure.emit(action); //"delete", "distance", "area"
  }

  handleCapture(captureType: CaptureType) {
    this.currentCaptureAction = captureType;
    this.onCapture.emit(captureType);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  abortCaptureWidget() {
    this.isShowCaptureTool = false;
    this.currentCaptureAction = null;
  }

  abortMeasurementWidget() {
    this.isShowMeasureTool = false;
    this.currentMeasureAction = null;
  }

  //#endregion
}
