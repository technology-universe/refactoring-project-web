import { Component, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
// import { PopupEditorExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';

@Component({
  selector: 'popup-editor',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss']
})
export class PopupEditorComponent implements OnInit {
  /****************************************
   **Component hiển thị giao diện popup****
   **chỉnh sửa + thêm mới các lớp dữ liệu**
   ****************************************/ 
  _data: object = {};
  _title: string = "";
  _layerData: LayerListModel;

  isCreatePopup: boolean = false;
  layerFields: LayerFieldsModel[] = [];
   
  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();
 
  //  @ViewChild(PopupEditorExtendComponent) popupExtend;
 
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  defaultTypes = ["string", "double", "int"];
   
  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService) { 
  }
 
  ngOnInit(): void {
  }
 
  open(layerData: LayerListModel, data?: object){
    this.isHiddenPopup = false;
    if (data) this.isCreatePopup = false;
    else this.isCreatePopup = true;
    this._layerData = layerData;
    this._title = this._layerData.name;
    this._data = data;
    this.getLayerFields(this._layerData.code, this._layerData.subCode)
  }
 
  close(){
    this.isHiddenPopup = true;
    this.onClose.emit();
  }

  submit(){
    this.onSubmit.emit();
  }
 
  checkType(value){
    return typeof value;
  }
 
  //  openInfoModal(title: string, data: any){
  //    this.popupExtend.open(title, data);
  //  }
 
  checkNotShowingField(field: string){
    let notShowingFields = ["Id", "CreatedAt", "StatusUpdAt","UpdatedAt"];
    if (notShowingFields.includes(field)) return false;
    else return true;
  }

  getLayerFields(layerCode, layerSubCode){
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          console.log(this.layerFields)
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
}
