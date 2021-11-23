import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerFieldsModel, PopupDataModel, LayerListModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';

@Component({
  selector: 'popup-extended',
  templateUrl: './popup.component.html',
  styleUrls: ['./popup.component.scss'],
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

export class PopupComponent implements OnInit {
 /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/ 
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  //popup
  _data: any = {};
  _layerCode: string = "";
  _layerSubCode: string = "";
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = PopupConfig.notShowingExtendedFieldsForPopup;
  _basicInforData: object;
  _detailInforData: object;

  _isMinimizePopup: boolean = false;

  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {};

  @Input() position:string;
  @Output() onClose = new EventEmitter<object>();

   //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private fieldsDicService: FieldsService, 
    private mapService: MapService, private toast: ToastrService, private layerListService: LayerListService, private authService: AuthService, private extendedDataService: ExtendedDataService) { 
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();

    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }

  //#region sort original when show data

  originalOrder(){
    return 0;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }
  
  //#endregion

  open(data: object, subscribeData){
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    this._data = data;
    this.selectionDataLayer = subscribeData.dataLayer;
    this._layerCode = subscribeData.extendedCode;
    this.getExtendedLayerByCode(this._layerCode);
    this._detailInforData = data;

  }

  getExtendedLayerByCode(code: string){
    try {
      this.extendedDataService.getExtendedObjClassByCode(code).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectionExtendedLayer = result.data[0] as LayerListModel;
          this.getLayerFields(this.selectionExtendedLayer.code, this.selectionExtendedLayer.subCode);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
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
          this.checkNotSharingFields(layerFields);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    for (const [key, value] of Object.entries(this._detailInforData)) {
      this._detailInforData[key] = {
        value: value,
        name: key
      }
      for (let field of layerFields){ 
        if (key.toLowerCase() == field.code.toLowerCase()) {
          if (this.checkNotShowingField(field.​​​code)) {
            delete this._detailInforData[key];
          } 
          else {
            this._detailInforData[key] = {
              value: value,
              name: field.name,
              seqNumber: field.seqNum,
              dataType: field.dataType
            }
          }
        } 
        // else if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0)  delete this._detailInforData[key];
      }
    }
  } 

  checkType(value){
    return typeof value;
  }

  checkAndFormatValue(data: PopupDataModel, value: string){
    if (data.dataType == "Date"){
      const [year, month, day] = value.split('-');
      return `${day}-${month}-${year}`;
    } else if (data.dataType == "DateTime") {
      const [date, time] = value.split(' ');
      const [year, month, day] = date.split('-');
      return `${time} ${day}-${month}-${year}`;
    } else {
      return value;
    }
  }

  checkNotShowingField(field: string){
    if (this._notShowingFields.includes(field.toLowerCase())) return true;
    else return false;
  }

  tooglePopupSize(){
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  headerClick(){
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
}
