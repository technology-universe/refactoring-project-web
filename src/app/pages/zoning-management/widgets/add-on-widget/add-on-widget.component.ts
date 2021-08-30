import { Component, AfterViewInit, Input, ViewChild } from '@angular/core';
import { MapDefaultConfig } from '@core/map/map-config.constant';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MapService } from '../../shared/services/map.service';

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

  @ViewChild('productInfoModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  isLocate: boolean = false;

  ngAfterViewInit(): void { }

  locate() {
    this.mapService.locate((e)=>{
      if (e.position) {
        this.isLocate = true;
      }
    });
  }

  cancelLocate() {
    this.mapService.cancelLocate();
    this.isLocate = false;
  }

  backToHome() {
    this.mapService.backToHome();
  }

  setZoomMap(unit) {
    if (unit === "up") {
      this.mapService.zoomIn();
    } else if (unit === "down") {
      this.mapService.zoomOut();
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
}
