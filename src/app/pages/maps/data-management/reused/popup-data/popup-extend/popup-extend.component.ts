import { Component, OnInit, Input } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { PopupConfig } from '@reused/shared/config/popup.config';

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

  constructor(private pubSubService: PubSubService) { 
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
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
  }

}
