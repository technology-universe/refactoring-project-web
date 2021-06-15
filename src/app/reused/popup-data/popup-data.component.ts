import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss']
})
export class PopupDataComponent implements OnInit {
  /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/ 
  @Input() title:string;
  @Input() data: object;

  @ViewChild(PopupExtendComponent) popupExtend;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService) { 
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {     
    this.data = changes.data.currentValue;
  }

  open(){
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
  }

  checkType(value){
    return typeof value;
  }

  openInfoModal(title: string, data: any){
    this.popupExtend.open(title, data);
  }
}


