import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
// import { PopupEditorExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { PopupConfig } from '../shared/config/popup.config';
import { PopupEditorInputModel } from "../shared/models/popup.model";

@Component({
  selector: 'popup-editor',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss'],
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
export class PopupEditorComponent implements OnInit {
  /****************************************
   **Component hiển thị giao diện popup****
   **chỉnh sửa + thêm mới các lớp dữ liệu**
   ****************************************/ 
  _data: any;
  _title: string = "";
  _layerData: LayerEditorModel;
  _returnData: object = {};
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
  _basicInforData: object;
  _detailInforData: object;

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  _isCreatePopup: boolean = false;
  layerFields: LayerFieldsModel[] = [];

  @Input() position:string;
   
  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onSave = new EventEmitter<object>();
 
  //  @ViewChild(PopupEditorExtendComponent) popupExtend;
 
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  defaultTypes = ["string", "double", "int", "ObjType"];
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService) { 
  }
 
  ngOnInit(): void {
  }
 
  open(layerEditor: LayerEditorModel, data?: object){

    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    if (data) this._isCreatePopup = false;
    else this._isCreatePopup = true;

    this._layerData = layerEditor;
    this._title = this._layerData.name;
    this._data = data;
    this.getLayerFields(this._layerData.code, this._layerData.subCode)
  }
 
  close(){
    this.isHiddenPopup = true;
    this.onClose.emit();
  }

  submit(){
    this.onSubmit.emit(this._returnData);
  }

  saveUpdate(){
    let editResult = {...this._basicInforData, ...this._detailInforData};
    let returnData = {
      data: editResult,
      id: this._data.id
    }
    this.onSave.emit(returnData);
  }
 
  checkType(value){
    return typeof value;
  }
  
  originalOrder(){
    return 0;
  }
 
  //  openInfoModal(title: string, data: any){
  //    this.popupExtend.open(title, data);
  //  }
 
  checkNotShowingField(field: string){
    if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          console.log(this.layerFields)
          this.filterNotInputFields();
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

  filterNotInputFields() {
    for (let field of this.layerFields){
      if (this.checkNotShowingField(field.code)) {
        if (field.dataType === "string") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          value: this._isCreatePopup ? "" : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;

        if (field.dataType === "ObjType") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          value: this._isCreatePopup ? null : this._data[Basic.lowercaseFirstLetter(field.code)].code,//check lại
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;
        
        if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          value:  this._isCreatePopup ? 0 : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;

        if (!this.defaultTypes.includes(field.dataType)) this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          value: null,//change after create selectbox
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;
      }
    }
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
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
