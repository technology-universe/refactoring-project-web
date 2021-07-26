import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { CacheAll } from '@app/core/lib/cache';
import { TTL, CacheConst } from '@core/constant/AnyConstant';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '../shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss'],
  animations: [
    trigger('popupAnimations', [      
      transition(':enter', [
        style({transform: 'translateY(-100%)'}),
        animate('200ms ease-in', style({transform: 'translateY(0%)'}))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({transform: 'translateY(-100%)'}))
      ])
    ])
  ]
})
export class PopupDataComponent implements OnInit {
  /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/ 
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  //popup
  _data: any = {};
  _title: string = "";
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _basicInforData: object;
  _detailInforData: object;
  
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  @Input() position:string;

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();

  @ViewChild(PopupExtendComponent) popupExtend;
   //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private fieldsDicService: FieldsService, 
    private mapService: MapService, private toast: ToastrService, private layerListService: LayerListService, private authService: AuthService) { 
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentPermission();

    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
    this.initDic();
  }

  //#region Dictionary for Popup Key
  initDic(){
    this.fieldsDicService.initDictionary();
    this._dic = this.fieldsDicService.dictionary;
    if (this._dic.length === 0) {
      try {
        this.fieldsDicService.getDictionaryForAllFields().subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._dic = result.data as LayerFieldsModel[];
            CacheAll.addCache(CacheConst.DICTIONARY_FIELDS, JSON.stringify(this._dic), 3, TTL.DICTIONARY);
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

  originalOrder(){
    return 0;
  }
  
  //#endregion

  open(title: string, data: object, code: string, subCode: string){
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    this._title = "" + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._basicInforData = Basic.sortObjectByArray(this._data, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._data, this._basicInforData);
    this.getLayerFields(this._layerCode, this._layerSubCode);
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;
    this.sortDic();
  }

  close(){
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.onClose.emit();
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let layerFields = result.data as LayerFieldsModel[];
          //console.log(layerFields)
          this.checkNotSharingFields(layerFields);
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    for (let field of layerFields){
      for (const [key, value] of Object.entries(this._basicInforData)) {
        if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP")  delete this._basicInforData[key];
      }
      for (const [key, value] of Object.entries(this._detailInforData)) {
        if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP")  delete this._detailInforData[key];
      }
    }
  } 

  checkType(value){
    return typeof value;
  }

  openInfoModal(title: string, data: any){
    this.popupExtend.open(title, data);
  }

  checkNotShowingField(field: string){
    if (this._notShowingFields.includes(field)) return false;
    else return true;
  }

  openDeleteModal(){
    this.title = "popup-info-modal-confirm_delete_title";
    this.subTitle = "popup-info-modal-confirm_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this._data);
  }

  deleteFeature($event){
    try {
      this.mapService.deleteFeatureFromLayer(this._layerCode, this._layerSubCode, $event.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("popup-info-modal-delete_success"));
          // remove modal and popup
          this.deleteModal.close();
          this.close();
          // publish add success to Main Component
          this.onDeleteFeature.emit({
            code: this._layerCode,
            subCode: this._layerSubCode
          })
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }    
  }

  updateFeature(){
    let layer = {
      name: this._title,
      code: this._layerCode,
      subCode: this._layerSubCode
    } as LayerEditorModel;
    
    this.onUpdateFeature.emit({
      layer: layer,
      data: this._data
    });
  }

  downloadExcel(){
    try {
      this.mapService.downloadFeatureFromLayer(this._layerCode, this._layerSubCode, "").subscribe(rs => {
        let fileName = "downloadfile.xlsx"
            var newBlob = new Blob([rs], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64" });
            
            if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                window.navigator.msSaveOrOpenBlob(newBlob, fileName);
                return;
            }
            
            const data = window.URL.createObjectURL(newBlob);
            
            var link = document.createElement('a');
            link.href = data;
            link.download = fileName;

            link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
            
            setTimeout(function () {
                window.URL.revokeObjectURL(data);
                link.remove();
            }, 100);
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }  
  }

  toggleBasicInfor(){
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor(){
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  tooglePopupSize(){
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  headerClick(){
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
}


