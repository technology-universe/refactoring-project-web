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
import * as XLSX from 'xlsx';
import { AuthService } from '@core/services/auth/auth.service';
import { ExportResultModalComponent } from './export-result-modal/export-result-modal.component';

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

  _widgetSize: string = "md";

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
   excelFileData: any;
   isDisabledSubmitImport: boolean = true;

   isAddingDataByExcel: boolean = false;
   @ViewChild(ExportResultModalComponent) _resultModal: ExportResultModalComponent;

   constructor(public authService: AuthService, public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService, 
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

  subscribeDrawEnd(data){
    this.onAddingFeature(data);
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  onSelectLayerForEditor($event){
    this.selectedAddingMode = "";
    this.fileUpload = null;
    this.excelFileData = null;
    this.clearReviewImportDataLayer();
    this.selectedLayer = $event.data as LayerListModel;
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  onSelectAddingType(mode: string){
    this.clearReviewImportDataLayer();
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
    this._widgetSize = 'md';
    this.isHiddenEditorWidget = false;
  }
 
  close(){
    this.isHiddenEditorWidget = true;
    this.cancelAdd();
    this.clearReviewImportDataLayer();
    this.onClose.emit();
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }
  
  onAddingFeature(data){
    this.isFillInputAddingMode = false;
    this.isAddingFeature = true;
    this.addingData = data.coord;
    this.distWard = data.distWard;
  }

  submitAdd(){
    if (this.selectedLayer.shapeType === "Polygon") 
    {
      this.mapService.checkComplexPolygon(this.addingData[0], (isComplex) => {
        if (isComplex) this.toast.error(this.translate.instant("editor-widget-error_polygon_complex"));
        else this.onAction.emit({
          data: this.addingData,
          distWard: this.distWard,
          type: "submit"
        })
      })
    }
    else this.onAction.emit({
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

    //get and check file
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

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(this.fileUpload);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelFileData = data;
    };
  }

  reviewImportExcel(){
    this.clearReviewImportDataLayer();
    let type = "";
    if (this.selectedLayer.code == "IndustrialPark" || this.selectedLayer.code == "IndustrialCluster") type = "Polygon";
    else type = "Point";
    if (!this.excelFileData) this.toast.error(this.translate.instant("editor-widget-error_import_file_null"));
    else {
      let check : boolean = true;
      let isHaveCoordFields : boolean = true;
      //remove title before review
      this.excelFileData.shift();
      this.excelFileData.map(e => {
        if (!e.ShapeCoords) {
          isHaveCoordFields = false;
          return
        } else {
          if (type === "Point") {
            let coordStrArr = e.ShapeCoords.split(",");
            let coordinates = [parseFloat(coordStrArr[0]), parseFloat(coordStrArr[1])];
            if (isNaN(coordinates[0]) || isNaN(coordinates[1])) {
              check = false;
              return
            }
          } else {
            let coordStrArr = e.ShapeCoords.split(";");
            if (coordStrArr.length < 4) {
              check = false;
              return
            }
            for (let coordStr of coordStrArr) {
              let _coord = coordStr.split(",");
              let coordinates = [parseFloat(_coord[0]), parseFloat(_coord[1])];
              if (isNaN(coordinates[0]) || isNaN(coordinates[1])) {
                check = false;
                return
              }
            }
          }
        }
        
      });
      if (!isHaveCoordFields) {
        this.toast.error(this.translate.instant("editor-widget-error_import_file_miss_coord"));
      } else {
        if (check) this.mapService.showImportExcelData(type, this.excelFileData);
        else this.toast.error(this.translate.instant("editor-widget-error_import_file"));
      }
    }
  }

  clearReviewImportDataLayer(){
    this.mapService.clearImportExcelData();
  }

  submitImportExcel(){
    this.isAddingDataByExcel = true;
    try {
      this.mapService.importFeatureByExcelToLayer(this.selectedLayer.code, this.selectedLayer.subCode, this.fileUpload).subscribe(rs => {
        this.isAddingDataByExcel = false;
        let result = rs as ApiReturnModel;
        this._resultModal.open(this.excelFileData, result.data);
        // if (result.code == 0) {
        //   this.toast.success(this.translate.instant("editor-widget-import_file_success"));
        // } else {
        //   if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        // }
      }, error => {
        this.isAddingDataByExcel = false;
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.isAddingDataByExcel = false;
      this.toast.error(error.statusText);
    }
  }

  downloadSampleFile(){
    let tmp = new Date().getTime();
    let fileName = this.selectedLayer.code + "_";
    if(this.selectedLayer.subCode) fileName += this.selectedLayer.subCode + "_";
    fileName += tmp;
    let url = "assets/file/DOIT_ExcelImport/"+this.selectedLayer.code+"_import.xlsx"
    let link = document.createElement("a");
        link.download = fileName;
        link.href = url;
        link.click();
  }
  //#endregion
}