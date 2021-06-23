import { Component, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsDictionaryService } from '@core/services/fields-dictionary/fields-dictionary.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { CacheAll } from '@app/core/lib/cache';
import { TTL, CacheConst } from '@core/constant/AnyConstant';
import { ApiReturnModel } from '@shared/models/global.model';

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
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  @Output() onClose = new EventEmitter<object>();

  @ViewChild(PopupExtendComponent) popupExtend;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private fieldsDicService: FieldsDictionaryService) { 
  }

  ngOnInit(): void {
    this.initDic();
  }

  initDic(){
    this.fieldsDicService.initDictionary();
    this._dic = this.fieldsDicService.dictionary;
    if (this._dic.length === 0) {
      try {
        this.fieldsDicService.getDictionaryForAllFields().subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._dic = result.data as LayerFieldsModel[];
            CacheAll.addCache(CacheConst.DICTIONARY_FIELDS, JSON.stringify(this._dic), 3, TTL.DEVICEID);
          } else {
            console.error(result.message);
          }
        }, error => {
          console.error(error.statusText);
        })
      } catch (error) {
        console.error(error.statusText);
      }
    }
  }

  translateDic(key) {
    let name = "";
    for (let item of this._sortDic){ 
      if (item.code.toLowerCase() === key.toLowerCase()) {
        name = item.name;
      }
    }
    if (name == "") name = key;
    return name;
  }

  sortDic(){
    this._sortDic = [] as LayerFieldsModel[];
    for (let item of this._dic){
      if (this._layerSubCode) {
        if (item.objClassCode === this._layerCode && item.objClassSubCode === this._layerSubCode) {
          this._sortDic.push(item);
        }
      } else {
        if (item.objClassCode === this._layerCode) {
          this._sortDic.push(item);
        }
      }
    }
  }

  open(title: string, data: object, code: string, subCode: string){
    this.isHiddenPopup = false;
    this._title = "" + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this.sortDic();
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


