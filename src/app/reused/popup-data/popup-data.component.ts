import { Component, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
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
  _data: object = {};
  _title: string = "";
  
  @Output() onClose = new EventEmitter<object>();

  @ViewChild(PopupExtendComponent) popupExtend;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService) { 
  }

  ngOnInit(): void {
  }

  open(title: string, data: object){
    this.isHiddenPopup = false;
    this._title = "" + title;
    this._data = data;
  }

  close(){
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.onClose.emit();
  }

  checkType(value){
    return typeof value;
  }

  openInfoModal(title: string, data: any){
    this.popupExtend.open(title, data);
  }

  checkNotShowingField(field){
    let notShowingFields = ["objectId", "id", "shape", "status", "statusUpdAt"];
    if (notShowingFields.includes(field)) return false;
    else return true;
  }
}


