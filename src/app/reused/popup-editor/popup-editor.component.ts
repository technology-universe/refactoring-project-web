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
  _popupSize: string = 'md';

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
  defaultTypes = ["string", "double", "int", "ObjType", "ArrayObjType"];
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService) { 
  }
 
  ngOnInit(): void {
  }

  //#region Main Fn

  submitCreate(){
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
  //#endregion
 
  //#region Animation Layout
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
    this._data = null;
    this._title = "";
    this._returnData = {};
    this._basicInforData = {};
    this._detailInforData = {};
    this.onClose.emit();
  }

  toggleBasicInfor(){
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor(){
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  togglePopupMinimize(){
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  togglePopupSize(size: string){
    this._popupSize = size;
  }

  headerClick(){
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
  //#endregion

  //#region Generate Input
  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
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

  checkShowingField(field: string){
    if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  filterNotInputFields() {
    for (let field of this.layerFields){
      if (this.checkShowingField(field.code)) {
        //kiểm tra 
        //nếu Popup chỉnh sửa => chỉ show allowshare == 1
        //nếu Popup thêm mới => show all
        if ((!this._isCreatePopup && field.allowShare === 1) || this._isCreatePopup) {
          if (field.dataType === "string") this._returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            value: this._isCreatePopup ? "" : this._data[Basic.lowercaseFirstLetter(field.code)],
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : ""
          } as PopupEditorInputModel;
  
          if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
            let value;
            if (this._isCreatePopup)  value = null
            else value = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)].code : null;
            
            this._returnData[field.code] = {
              type: field.dataType,
              name: field.name,
              value: value,
              apiUrl: field.apiURL ? field.apiURL : "",
              componentUi: field.componentUI ? field.componentUI : ""
            } as PopupEditorInputModel;
          }
  
          if (field.dataType.includes("List") && field.componentUI == "Combobox(MultiChoice)") {
            let value;
            if (this._isCreatePopup)  {
              value = null
            } else {
              let currentValue = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)] : null;
              if (currentValue.length){
                value = [];
                for (let item of currentValue){
                  value.push(item.code)
                }
              } else {
                value = null;
              }
            } 
            this._returnData[field.code] = {
              type: "ArrayObjType",
              name: field.name,
              value: this._isCreatePopup ? null : value,//dạng string[]
              apiUrl: field.apiURL ? field.apiURL : "",
              componentUi: field.componentUI ? field.componentUI : ""
            } as PopupEditorInputModel;
          }
          
          if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
            type: field.dataType,
            name: field.name,
            value:  this._isCreatePopup ? 0 : this._data[Basic.lowercaseFirstLetter(field.code)],
            apiUrl: field.apiURL ? field.apiURL : "",
            componentUi: field.componentUI ? field.componentUI : ""
          } as PopupEditorInputModel;
        }
      }
    }
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
  }
  //#endregion
}
