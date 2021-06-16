import { Component, AfterViewInit, Input } from '@angular/core';
import { MapDefaultConfig } from '@core/map/map-config.constant';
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
  constructor(private mapService: MapService) { }
  isLocate: boolean = false;

  ngAfterViewInit(): void {

  }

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

}
