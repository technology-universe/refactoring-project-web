import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { EditorWidgetConfig } from '../../shared/configs/editor-widget.config';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';

@Component({
  selector: 'editor-widget',
  templateUrl: './editor-widget.component.html',
  styleUrls: ['./editor-widget.component.scss']
})
export class EditorWidgetComponent implements OnInit {
/******************************
   **Component hiển thị đồng bộ**
   **giao diện của layerlist*****
   ******************************/ 
   @Output() onSelectLayer = new EventEmitter<object>();
   @Output() onClose = new EventEmitter<object>();
   @Output() onAction = new EventEmitter<object>();

   @ViewChild(SelectboxWSearchComponent) _selectbox;

   //permission
  _permissionCreateType: PermissionType = PermissionType.create;

   scrollbarConfig: PerfectScrollbarConfigInterface = {};
   isHiddenEditorWidget: boolean = true;

   selectboxTitle: string = "search-widget-selectbox_title";
   listLayers: LayerListModel[] = [];

   addingMode = EditorWidgetConfig.mode;
   selectedLayer: LayerListModel;
   selectedLayerFields: any;
   selectedAddingMode: string = "";

   isAddingFeature: boolean = false;
   isContinueAdding: boolean = false;
   isFillInputAddingMode: boolean = false;
   addingData: any;
   distWard: any;

   fileUpload: any;
   isDisabledSubmitImport: boolean = true;

   constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
    private toast:ToastrService, private mapService:MapService, private userPermService: UserPermissionService) { 
   }
 
  ngOnInit(): void {
    this.loadData();
  }
 
  loadData(){
     try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          for (let layer of this.listLayers) {
            if (!this.checkPermission(layer, this._permissionCreateType)) this.listLayers = Basic.removeObj(this.listLayers, layer);
          }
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

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  onSelectLayerForEditor($event){
    this.selectedAddingMode = "";
    this.fileUpload = null;
    this.selectedLayer = $event.data as LayerListModel;
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onSelectAddingType(mode: string){
    this.selectedAddingMode = mode;
    if (mode == EditorWidgetConfig.mode.handmade){
      this.addingByHandmade();
    }
    if (mode == EditorWidgetConfig.mode.import){
      this.addingByImportExcel();
    }
    this.onSelectLayer.emit({
      data: this.selectedLayer,
      mode: this.selectedAddingMode
    });
  }
 
  addingByHandmade(){
    this.isFillInputAddingMode = false;
    this.isAddingFeature = false;
    this.isContinueAdding = false;
  }

  addingByImportExcel(){
    this.isDisabledSubmitImport = true;
    this.fileUpload = null;
    this.mapService.resetDraw();
  }

  open(){
    this._selectbox.refresh();
    this.isHiddenEditorWidget = false;
  }
 
  close(){
    this.isHiddenEditorWidget = true;
    this.cancelAdd();
    this.onClose.emit();
  }

  onAddingFeature(data){
    this.isFillInputAddingMode = false;
    this.isAddingFeature = true;
    this.addingData = data.coord;
    this.distWard = data.distWard;
  }

  submitAdd(){
    this.onAction.emit({
      data: this.addingData,
      distWard: this.distWard,
      type: "submit"
    })
  }

  refreshAdd(){
    this.isAddingFeature = false;
    this.addingData = null;

    this.onAction.emit({
      type: "refresh"
    })
  }

  cancelAdd(){
    this.isAddingFeature = false;
    this.selectedAddingMode = "";
    this.addingData = null;
    this.selectedLayer = null;
    // this.loadData();
    this._selectbox.refresh();
    this.onAction.emit({
      type: "cancel"
    })
  }

  //#region continue adding after add success
  onAddingSuccess(){
    this.isContinueAdding = true;
    this.isAddingFeature = false;
  }

  continueAdding(){
    this.isContinueAdding = false;
    this.refreshAdd();
  }

  cancelContinueAdding(){
    this.selectedAddingMode = "";
    this.isContinueAdding = false;
    this.cancelAdd();
  }
  //#endregion

  //#region filling coordinates to add
  submitFillingCoordinates(coord){
    let data = [parseFloat(coord.longitude), parseFloat(coord.latitude)];
    let geom = this.mapService.getGeometryFromCoordinates(data);
    this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
      let result = {
        distWard: e,
        coord: data
      }
      this.onAddingFeature(result);
    })
  }

  onFillInput(){
    this.isFillInputAddingMode = true;
  }

  hideFillInput(){
    this.isFillInputAddingMode = false;
  }
  //#endregion

  //#region IMPORT EXCEL
  onFileSelected($event){
    if (this.fileUpload) this.fileUpload = null;
    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") this.isDisabledSubmitImport = false;
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }
    //review file name
    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;
  }

  submitImportExcel(){
    try {
      this.mapService.importFeatureByExcelToLayer(this.selectedLayer.code, this.selectedLayer.subCode, this.fileUpload).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("editor-widget-import_file_success"));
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

  downloadSampleFile(){
    let tmp = new Date().getTime();
    let fileName = this.selectedLayer.code + "_";
    if(this.selectedLayer.subCode) fileName += this.selectedLayer.subCode + "_";
    fileName += tmp;
    let url = "assets/file/import_excel/"+this.selectedLayer.code+".xlsx"
    let link = document.createElement("a");
        link.download = fileName;
        link.href = url;
        link.click();
  }
  //#endregion
}