import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';

@Component({
  selector: 'popup-extend',
  templateUrl: './popup-extend.component.html',
  styleUrls: ['./popup-extend.component.scss']
})
export class PopupExtendComponent implements OnInit {
  /*************************************
   **Component hiển thị giao diện*******
   **popup mở rộng cho các lớp dữ liệu**
   *************************************/ 
  title: string = "";
  showingData: any = [];
  page: number = 1;
  pageSize: number = 5;
  isHiddenPopup: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  constructor(private pubSubService: PubSubService) { 
    this.pubSubService.onClosedPopupDataSubject.subscribe(data=>{
      this.close();
    });
  }

  ngOnInit(): void {
  }


  open(title:string, data: any) {
    this.page = 1;
    this.title = title;
    this.showingData = data;
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
  }

}
