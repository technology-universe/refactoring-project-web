import { Component, AfterViewInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MeasureType } from '@app/core/map/enums/measureType';
import { CaptureType } from '@app/core/map/enums/capture-type';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { environment } from '@env/environment';

@Component({
  selector: 'add-on-widget',
  templateUrl: './add-on-widget.component.html',
  styleUrls: ['./add-on-widget.component.scss']
})
export class AddOnWidgetComponent implements AfterViewInit {
  /**********************************
   **Component hiển thị giao diện****
   **xử lý tính năng của các widget**
   **********************************/
  constructor(private modalService: NgbModal) { }

  @Input() set isCapturing(value: boolean){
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

  @ViewChild('productInfoModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;
  provinceName = GlobalVariables.provinceName();
  INFORMATION = GlobalVariables.information;

  private _isCapturing: boolean = false;

  isLocate: boolean = false;
  isShowMeasureTool: boolean = false;
  isShowCaptureTool: boolean = false;
  currentMeasureAction: MeasureType = null;
  currentCaptureAction: CaptureType = null;
  readonly MEASURE_TYPE = {
    Area: MeasureType.Area,
    Distance: MeasureType.Distance,
    Refresh: MeasureType.Refresh,
    Delete: MeasureType.Delete,
  };
  readonly CAPTURE_TYPE = {
    FullScreen: CaptureType.FullScreen,
    CropScreen: CaptureType.CropScreen,
  };

  ngAfterViewInit(): void { }

  locate() {
    this.isLocate = true;
    this.onTrackPosition.emit(this.isLocate);
  }

  cancelLocate() {
    this.isLocate = false;
    this.onTrackPosition.emit(this.isLocate);
  }

  backToHome() {
    this.onGoToHome.emit();
  }

  setZoomMap(unit) {
    if (unit === "up") {
      this.onZoom.emit(1);
    } else if (unit === "down") {
      this.onZoom.emit(-1);
    }
  }

  openIntroInfoModal() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: "md"
    });
  }

  closeIntroInfoModal() {
    this.modalReference?.close();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  toggleCaptureWidget() {
    this.isShowCaptureTool = !this.isShowCaptureTool;
    if (!this.isShowCaptureTool) {
      this.abortCaptureWidget();
    }
  }

  toggleMeasurementWidget() {
    this.isShowMeasureTool = !this.isShowMeasureTool;
    if (!this.isShowMeasureTool) {
      this.abortMeasurementWidget();
      this.onMeasure.emit(MeasureType.Delete);
    }
  }

  abortCaptureWidget() {
    this.isShowCaptureTool = false;
    this.currentCaptureAction = null;
  }

  abortMeasurementWidget() {
    this.isShowMeasureTool = false;
    this.currentMeasureAction = null;
  }

  actionMeasure(action: MeasureType) {
    if (action !== MeasureType.Refresh) this.currentMeasureAction = action;
    this.onMeasure.emit(action); //"delete", "distance", "area"
  }

  handleCapture(captureType: CaptureType) {
    this.currentCaptureAction = captureType;
    this.onCapture.emit(captureType);
  }
}
