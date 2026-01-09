import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerFieldsModel, PopupDataModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'popup-sharing',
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
  ],
  providers: [DecimalPipe]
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
  _title: string = "";
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  // _notShowingFields: string[] = PopupConfig.notShowingFields;
  _notShowingFields: string[] = [];
  _basicInforData: object;
  _detailInforData: object;
  
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  @Input() position:string;

  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();

   //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private fieldsDicService: FieldsService, private toast: ToastrService, private layerListService: LayerListService, private authService: AuthService, private decimalPipe: DecimalPipe) { 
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

  open(title: string, data: object, code: string, subCode: string){
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    this._title = "" + title;
    this._data = data;
    delete this._data["id"];
    this._layerCode = code;
    this._layerSubCode = subCode;

    this.getLayerFields(this._layerCode, this._layerSubCode);
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;
  }

  close(){
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.onClose.emit();
  }

  getLayerFields(layerCode, layerSubCode){
    this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let layerFields = result.data as LayerFieldsModel[];
        this.checkNotSharingFields(layerFields);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    //create basic data and detail data
    this._basicInforData = Basic.sortObjectByArray(this._data, this._basicInforFields);
    const detailInfoFields = layerFields.filter(field => !this._basicInforFields.includes(field.code.toLowerCase())).map(field => field.code.toLowerCase());
    this._detailInforData = Basic.sortObjectByArray(this._data, detailInfoFields);
    // this._detailInforData = Basic.diffenceBetweenObjects(this._data, this._basicInforData);
    
    //init dic and filter not showing fields

    for (const [key, value] of Object.entries(this._basicInforData)) {
      this._basicInforData[key] = {
        value: value,
        name: key
      }
      for (let field of layerFields){ 
        if (key.toLowerCase() == field.code.toLowerCase()  && field.allowShare === 1) {
          this._basicInforData[key] = {
            value: value,
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType
          }
        } 
        else if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0)  delete this._basicInforData[key];
      }
    }

    for (const [key, value] of Object.entries(this._detailInforData)) {
      this._detailInforData[key] = {
        value: value,
        name: key
      }
      for (let field of layerFields){ 
        if (key.toLowerCase() == field.code.toLowerCase()  && field.allowShare === 1) {
          this._detailInforData[key] = {
            value: value,
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType
          }
        } 
        else if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0)  delete this._detailInforData[key];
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
    } else if (['double', 'int', 'float', 'long'].includes(data?.dataType?.toLowerCase())) {
      const number = this.decimalPipe.transform(value, '1.0-10');
      return number;
    } else {
      return value;
    }
  }

  checkNotShowingField(field: string){
    if (this._notShowingFields.includes(field)) return false;
    else return true;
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
