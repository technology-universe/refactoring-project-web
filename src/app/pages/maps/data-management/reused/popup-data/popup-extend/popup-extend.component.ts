import { Component, OnInit, Input } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { MapService } from '@core/map/services/map.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Component({
  selector: 'popup-extend',
  templateUrl: './popup-extend.component.html',
  styleUrls: ['./popup-extend.component.scss'],
  animations: [
    trigger('popupAnimations', [      
      transition(':enter', [style({ transform: 'translateX(100%)' }), animate('.3s ease-out', style({ transform: 'translateX(0%)' }))]),
      transition(':leave', [style({ transform: 'translateX(0%)' }), animate('.3s ease-out', style({ transform: 'translateX(100%)' }))])
    ])
  ]
})
export class PopupExtendComponent implements OnInit {
  /*************************************
   **Component hiển thị giao diện*******
   **popup mở rộng cho các lớp dữ liệu**
   *************************************/ 
  @Input() position:string;

  title: string = "";
  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;
  isHiddenPopup: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isShowingTime: boolean = false;

  constructor(private mapService: MapService, private pubSubService: PubSubService, ) { 
    this.pubSubService.onClosedPopupDataSubject.subscribe(data=>{
      this.close();
    });
  }

  ngOnInit(): void {
    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }


  open(title:string, data: any) {
    this.page = 1;
    this.title = title;
    this.showingData = data;
    this.isShowingTime = false;
    this.isHiddenPopup = false;
  }

  openByUrl(title:string, tableCode: string, layerCode: string) {
    this.page = 1;
    this.title = title;
    this.mapService.getLinkTableByCode(tableCode, layerCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      this.showingData = result.data;
      if (this.showingData[0]) {
        if (this.showingData[0].incidentDate) this.isShowingTime = true;
        else this.isShowingTime = false;
      } else {
        this.isShowingTime = false;
      }
    })
    // this.showingData = data;
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
  }

  formatDate(data: any){
    let date;
    if (data.incidentDate) { 
      date = data.incidentDate
      const [year, month, day] = date.split('-');
      return `${day}-${month}-${year}`;
    } else {
      return "";
    }
  }

  checkShowingTime(){
    if (this.showingData[0].incidentDate) return true;
    else return false;
  }

}
