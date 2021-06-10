import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss']
})
export class PopupDataComponent implements OnInit {
  @Input() title:string;
  @Input() data: object;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService) { 
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {     
    this.data = changes.data.currentValue;
    console.log(this.data)
  }

  open(){
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
  }

  checkType(value){
    return typeof value;
  }
}


