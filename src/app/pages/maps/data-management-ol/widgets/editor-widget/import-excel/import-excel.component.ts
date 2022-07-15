import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { EditorWidgetConfig } from '../../../shared/configs/editor-widget.config';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import * as XLSX from 'xlsx';
import { AuthService } from '@core/services/auth/auth.service';
import { ExportResultModalComponent } from '../../../shared/components/export-result-modal/export-result-modal.component';
import { MapServiceOL } from '@app/core/map-ol/services/map.service';
import { ActionType } from '@app/core/map-ol/enums/actionType';

@Component({
  selector: 'import-excel',
  templateUrl: './import-excel.component.html',
  styleUrls: ['./import-excel.component.scss']
})
export class ImportExcelComponent implements OnInit {

  //#region Input, Output

  @Input() set inputSelectedLayer(value: LayerListModel) {
    this.selectedLayer = value;
  }

  @Output() onClear = new EventEmitter<object>();
  @Output() onCancel = new EventEmitter<object>();
  @Output() onReview = new EventEmitter<object>();

  @ViewChild(ExportResultModalComponent) exportResultModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  selectedLayer: LayerListModel;

  fileUpload: any;
  excelFileData: any;
  isDisabledSubmitImport: boolean = true;

  isAddingDataByExcel: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    public authService: AuthService,
    public translate: TranslateService,
    private toast: ToastrService,
    private mapOLService: MapServiceOL,
  ) { }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void { }

  //#endregion

  //#region Event

  handleSubmitImportExcel() {
    this.isAddingDataByExcel = true;
    this.importExcel();
  }

  handleDownloadSampleFile() {
    const tmp = new Date().getTime();
    let fileName = this.selectedLayer.code + "_";
    if (this.selectedLayer.subCode) fileName += this.selectedLayer.subCode + "_";
    fileName += tmp;
    // const url = "assets/file/DOIT_ExcelImport/"+this.selectedLayer.code+"_import.xlsx"
    const url = "assets/file/ExcelImport_New/ExcelImport_" + this.selectedLayer.code + ".xlsx"
    const link = document.createElement("a");
    link.download = fileName;
    link.href = url;
    link.click();
  }

  handleChooseFile($event) {
    this.onClear.emit();
    if (this.fileUpload) this.fileUpload = null;

    //get and check file
    this.fileUpload = $event.target.files[0];
    if (this.fileUpload.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") this.isDisabledSubmitImport = false;
    else {
      this.toast.error(this.translate.instant("editor-widget-import_invalid_file"));
      this.isDisabledSubmitImport = true;
    }

    //review file name
    const fileName = this.fileUpload.name;
    const nextSibling = $event.target.nextElementSibling;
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
      this.excelFileData.shift();
    };
  }

  handleReviewImportExcel() {
    let type = "";
    if (this.selectedLayer.code === "IndustrialPark" || this.selectedLayer.code === "IndustrialCluster") type = "Polygon";
    else type = "Point";
    if (!this.excelFileData) this.toast.error(this.translate.instant("editor-widget-error_import_file_null"));
    else {
      let check: boolean = true;
      let isHaveCoordFields: boolean = true;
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
        if (check) {
          // this.mapService.showImportExcelData(type, this.excelFileData);
          this.onReview.emit({ type: type, data: this.excelFileData });
        }
        else this.toast.error(this.translate.instant("editor-widget-error_import_file"));
      }
    }
  }

  handleCancelImportExcel() {
    this.onCancel.emit();
  }

  //#endregion

  //#region Data

  importExcel() {
    this.mapOLService.importFeatureByExcelToLayer(this.selectedLayer.code, this.selectedLayer.subCode, this.fileUpload).subscribe(rs => {
      this.isAddingDataByExcel = false;
      const result = rs as ApiReturnModel;
      if (!this.authService.checkInvalidResponse(result)) {
        this.exportResultModalComponent.open(this.excelFileData, result.data);
      }
    }, error => {
      this.isAddingDataByExcel = false;
      this.toast.error(error.message);
    })
  }

  //#endregion

  //#region Method

  //#endregion

}
