import { Component, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MapService } from '@core/map/services/map.service';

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
  constructor(private mapService: MapService, private modalService: NgbModal) { }

  @Output() onMeasure = new EventEmitter<string>();
  @Output() onZoom = new EventEmitter<number>();
  @Output() onGoToHome = new EventEmitter<number[]>();
  @Output() onTrackPosition = new EventEmitter<boolean>();

  @ViewChild('productInfoModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  isLocate: boolean = false;
  isShowMeasureTool: boolean = false;
  currentMeasureAction: string = "";

  ngAfterViewInit(): void { }

  locate() {
    // this.mapService.locate((e)=>{
    //   if (e.position) {
    //     this.isLocate = true;
    //   }
    // });
    this.isLocate = true;
    this.onTrackPosition.emit(this.isLocate);
  }

  cancelLocate() {
    // this.mapService.cancelLocate();
    this.isLocate = false;
    this.onTrackPosition.emit(this.isLocate);
  }

  backToHome() {
    // this.mapService.backToHome();
    this.onGoToHome.emit();
  }

  setZoomMap(unit) {
    if (unit === "up") {
      this.onZoom.emit(1);
    } else if (unit === "down") {
      this.onZoom.emit(-1);
    }
  }

  openIntroInfoModal(){
    this.modalReference = this.modalService.open(this.modal, {
          ariaLabelledBy: 'modal-basic-title', 
          centered: false,
          size: "md"
    });
  }

  closeIntroInfoModal(){
    this.modalReference.close();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  toggleMeasurementWidget(){
    this.isShowMeasureTool = !this.isShowMeasureTool;
    if (!this.isShowMeasureTool) {
      this.currentMeasureAction = "";
      this.onMeasure.emit("delete");
    }
  }

  actionMeasure(action: string) {
    if (action != 'refresh') this.currentMeasureAction = action;
    this.onMeasure.emit(action); //"delete", "distance", "area"
  }
}
