import { Component, OnInit, Output, Input, EventEmitter, OnChanges, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
// import { PopupEditorExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '../../shared/services/map.service';
import { ShapeModel } from '@shared/models/global.model';
// import * as geometry from '@arcgis/core/geometry';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { PopupEditorInputModel } from "@reused/shared/models/popup.model";

@Component({
  selector: 'zoning-popup-editor',
  templateUrl: './popup-editor.component.html',
  styleUrls: ['./popup-editor.component.scss']
})
export class PopupEditorComponent implements OnInit, OnChanges, AfterViewChecked {
  /****************************************
   **Component hiển thị giao diện popup****
   **chỉnh sửa + thêm mới các lớp dữ liệu**
   ****************************************/

  _data: object = {};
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

  coordinates: number[] = [];
  shapeFillInput: ShapeModel;

  @Input() inputShape: ShapeModel;
  @Output() onClose = new EventEmitter<object>();
  @Output() onSubmit = new EventEmitter<object>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  defaultTypes = ["string", "double", "int"];

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private toast: ToastrService, private mapService: MapService, private cdRef: ChangeDetectorRef) {
  }

  ngOnInit(): void {
  }

  ngOnChanges() {
    if (this.inputShape) {
      this.shapeFillInput = this.inputShape;
    }
  }

  ngAfterViewChecked() {
    this.cdRef.detectChanges();
  }

  open(layerEditor: LayerEditorModel, data?: object) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    if (data) this._isCreatePopup = false;
    else this._isCreatePopup = true;

    this._layerData = layerEditor;
    this._title = this._layerData.name;
    this._data = data;
    this.getLayerFields(this._layerData.code, this._layerData.subCode);
  }

  close() {
    this.isHiddenPopup = true;
    this.onClose.emit();
    if (this.mapService._sketchViewModel) {
      this.mapService._sketchViewModel.destroy();
    }
    this.mapService.removeAllHighlightFeature();
    this.mapService.removeSketchToMap();
  }

  submit() {
    this.onSubmit.emit(this._returnData);
  }

  submitUpdate() {
    this.onSubmit.emit(this._returnData);
    if (this.mapService._sketchViewModel) {
      this.mapService._sketchViewModel.destroy();
    }
    this.mapService.removeAllHighlightFeature();
    this.mapService.removeSketchToMap();
  }

  checkType(value) {
    return typeof value;
  }

  originalOrder() {
    return 0;
  }

  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  togglePopupMinimize() {
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  togglePopupSize(size: string) {
    this._popupSize = size;
  }

  headerClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }

  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // check allow share
          this.layerFields = result.data.filter(item => item.allowShare === 1);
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

  checkNotShowingField(field: string) {
    if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  filterNotInputFields() {
    for (let field of this.layerFields) {
      if (this.checkNotShowingField(field.code)) {
        if (field.dataType === "string") this._returnData[field.code] = {
          type: field.dataType,
          name: field.name,
          value: this._isCreatePopup ? "" : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;

        if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
          let value;
          if (this._isCreatePopup) value = null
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
          if (this._isCreatePopup) {
            value = null
          } else {
            let currentValue = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)] : null;
            if (currentValue.length) {
              value = [];
              for (let item of currentValue) {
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
          value: this._isCreatePopup ? 0 : this._data[Basic.lowercaseFirstLetter(field.code)],
          apiUrl: field.apiURL ? field.apiURL : "",
          componentUi: field.componentUI ? field.componentUI : ""
        } as PopupEditorInputModel;
      }
    }
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
  }

  changeTab($event) {
    if ($event.nextId === 'spatial') {
      this.mapService.addSketchToMap();
      this.mapService._sketchViewModel.on("update", (event) => {
        // on complete
        if (event.state === "complete") {
          let geo = event.graphics[0].geometry as any;
          if (geo.type === "polygon") {
            this.shapeFillInput.coordinates = geo.rings[0];
          } else {

          }
          // remove graphic sketch on the map
          //this.mapService.removeSketchToMap(event.graphics);
        }
      });
    } else {
      this.mapService._sketchViewModel.destroy();
      this.mapService.removeAllHighlightFeature();
      this.mapService.removeSketchToMap();
    }
  }

  submitFillingCoordinates($event) {
    // console.log({submitFillingCoordinates: $event});
  }

  getHiddenPopup() {
    return this.isHiddenPopup;
  }

}
