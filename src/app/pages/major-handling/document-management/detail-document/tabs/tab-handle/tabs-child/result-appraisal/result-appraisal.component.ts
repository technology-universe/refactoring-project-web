import { Component, OnInit } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'result-appraisal',
  templateUrl: './result-appraisal.component.html',
  styleUrls: ['./result-appraisal.component.scss']
})
export class ResultAppraisalComponent implements OnInit {
  layerFields: LayerFieldsModel[] = [];
  selectedLayer: LayerListModel;
  listLayers: LayerListModel[] = [];

  _returnData: object;
  _basicInforData: object;
  _detailInforData: object;
  _data: any;
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
  _isEnt: boolean = false;
  _isCreatePopup: boolean = true;
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  editedLongitude: string = "";
  editedLatitude: string = "";

  validLongitude: boolean = false;
  validLatitude: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    private layerListService: LayerListService,
    public translate: TranslateService,
    public toast: ToastrService,
    public authService: AuthService,
    private documentService: DocumentService,

  ) { }

  ngOnInit(): void {
    this.documentService.admstrProcedSectorObservable.subscribe(res => {
      if (res != null) {
        let layerCode = res.objClassCodeITD;
        let layerSubCode = res.objClassSubCodeITD;
        this.getListObjClasses(layerCode, layerSubCode);
      }
    })
  }
  getLayerFields(layerCode, layerSubCode) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // console.log(this.layerFields)
          this.filterNotInputFields();
          // this.appliedFields = this.renderAppliedFields(this.layerFields);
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
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this._data, this._isCreatePopup, this.layerFields, this._notShowingEditorFields);
    this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
    console.log(this._returnData)
    console.log(this._basicInforData)
    console.log(this._detailInforData)
  }

  open(layerCode, layerSubCode) {
    debugger
    this.selectedLayer = this.getSelectedLayerToEdit(layerCode, layerSubCode);
    let isEnt = Basic.checkValidJSONString(this.selectedLayer.extra) ? JSON.parse(this.selectedLayer.extra) : { isEnt: false };
    this._isEnt = typeof isEnt.isEnt === "boolean" ? isEnt.isEnt : false;
    //edit coordinates    
    this.getLayerFields(layerCode, layerSubCode)
  }
  getSelectedLayerToEdit(code: string, subCode: string): LayerListModel {
    // debugger
    for (let item of this.listLayers) {
      if (subCode) {
        if (item.code === code && item.subCode === subCode) return item;
      } else {
        if (item.code === code) return item
      }
    }
  }

  getListObjClasses(layerCode, layerSubCode) {
    try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          this.open(layerCode, layerSubCode);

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

  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }
  isValidCoordinates(value: string) {
    if (isNaN(+value)) return false;
    else return true;
  }
  getCoor(e) {
    this.editedLongitude = e.coordinates[0];
    this.editedLatitude = e.coordinates[1];
  }
  editedLongitudeChange($event) {
    if ($event) {
      this.validLongitude = false;
      return
    }
  }
  editedLatitudeChange($event) {
    if ($event) {
      this.validLatitude = false;
      return
    }
  }
  submitCreate() {
    if (!this.editedLongitude) {
      this.validLongitude = true;
      return
    }
    if (!this.editedLatitude) {
      this.validLatitude = true;
      return
    }
    // this.onSubmit.emit(this._returnData);
    console.log(this._returnData)
  }
  checkDisabledSaveUpdateBtn(lon: string, lat: string) {
    if (this.selectedLayer?.shapeType === "Polygon") {
      return false
    } else {
      if (lon && lat && this.isValidCoordinates(lon) && this.isValidCoordinates(lat)) {
        return false;
      } else return true;
    }
  }
  // onSubmitPopupCreate($event){
  //   this.addFeature($event);
  // }

  // addFeature(data: object){
  //   let obj = this.dataProcessingForActionObj(data);
  //   //create shape
  //   obj['shape'] = {
  //     type: this.selectedLayerToEditor.shapeType,
  //     coordinates: this.addingFeatureData
  //   }
  //   //create dist/ward
  //   if (this.selectedLayerToEditor.shapeType === "Point"){
  //     obj['district'] = {
  //       code: this.addingFeatureDistWard.district.code,
  //     }
  //     obj['ward'] = {
  //       code: this.addingFeatureDistWard.ward.code,
  //     }
  //   }

  //   try {
  //     this.mapService.addFeatureToLayer(this.selectedLayerToEditor.code, this.selectedLayerToEditor.subCode, obj).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(this.translate.instant("editor-widget-create_success") + this.selectedLayerToEditor.name);
  //         // publish add success to Editor Widget
  //         this.publishAddingSuccess(); 
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
  //       else this.toast.error(error.statusText);
  //     })
  //   } catch (error) {
  //     this.toast.error(this.translate.instant("global_system_error"));
  //   }
  // }
}
