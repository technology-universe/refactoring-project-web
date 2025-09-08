import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ToastrService } from 'ngx-toastr';
import * as XLSX from 'xlsx';
import { AuthService } from '@core/services/auth/auth.service';
import { DrawType } from '@app/core/map/enums/drawType';
import { GlobalVariables } from '@app/core/constant/global-variables';
import { Basic } from '@app/core/lib/basic';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { isBNH } from '@app/core/lib/check-province-code';

@Component({
  selector: 'import-excel',
  templateUrl: './import-excel.component.html',
  styleUrls: ['./import-excel.component.scss'],
})
export class ImportExcelComponent implements OnInit {
  //#region Input, Output

  @Input() set inputSelectedLayer(value: LayerListModel) {
    this.selectedLayer = value;
  }

  @Output() onClear = new EventEmitter();
  @Output() onCancel = new EventEmitter();
  @Output() onSubmit = new EventEmitter<object>();
  @Output() onReview = new EventEmitter<object>();

  //#endregion

  //#region Constant

  readonly PROVINCE_NAME = GlobalVariables.provinceName();

  //#endregion

  //#region Variable

  selectedLayer: LayerListModel;

  fileUpload: any;
  excelFileData: any;

  activeSubmitImport: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private _translateService: TranslateService,
    private _toastrService: ToastrService,
    private _dynamicService: DynamicService,
    private _authService: AuthService,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleDownloadSampleFile() {
    if (this.selectedLayer.type === ModelType.Dynamic) {
      this._exportExcelTemplate(this.selectedLayer.code);
    } else {
      const tmp = new Date().getTime();
      let fileName = this.selectedLayer.code + '_';
      if (this.selectedLayer.subCode)
        fileName += this.selectedLayer.subCode + '_';
      fileName += tmp;
      // const url = "assets/file/DOIT_ExcelImport/"+this.selectedLayer.code+"_import.xlsx"
      const layerCode =
        this.selectedLayer.code === 'KeyEnergy' && isBNH
          ? this.selectedLayer.code + '_BNH'
          : this.selectedLayer.code;
      const url =
        'assets/file/ExcelImport_New/ExcelImport_' + layerCode + '.xlsx';
      const link = document.createElement('a');
      link.download = fileName;
      link.href = url;
      link.click();
    }
  }

  handleChooseFile($event) {
    this.onClear.emit();

    //get and check file
    this.fileUpload = $event.target.files[0];
    $event.target.files = undefined;
    $event.target.value = '';
    if (!this.fileUpload) return;

    if (
      this.fileUpload.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ) {
      this.activeSubmitImport = false;
    } else {
      this._toastrService.error(
        this._translateService.instant('editor-widget-import_invalid_file')
      );
      this.activeSubmitImport = true;
      return;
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
      // this.excelFileData.shift();
    };
  }

  handleSubmitImportExcel() {
    this.onSubmit.emit({
      selectedLayer: this.selectedLayer,
      excelFileData: this.excelFileData,
      fileUpload: this.fileUpload,
    });
  }

  handleReviewImportExcel() {
    let type: DrawType = null;
    if (
      this.selectedLayer.code === 'IndustrialPark' ||
      this.selectedLayer.code === 'IndustrialCluster'
    )
      type = DrawType.Polygon;
    else type = DrawType.Point;
    if (!this.excelFileData)
      this._toastrService.error(
        this._translateService.instant('editor-widget-error_import_file_null')
      );
    else {
      let check: boolean = true;
      let isHaveCoordFields: boolean = true;
      const startRow = this.selectedLayer.type === ModelType.Dynamic ? 2 : 1;
      const data = this.excelFileData.slice(startRow);
      data?.map((e) => {
        const shapeCoords = e.ShapeCoords;
        const shape = e.Shape;

        if (!shapeCoords && !shape) {
          isHaveCoordFields = false;
          return;
        }

        if (shapeCoords) {
          if (type === DrawType.Point) {
            let coordStrArr = shapeCoords.split(',');
            let coordinates = [
              parseFloat(coordStrArr[0]),
              parseFloat(coordStrArr[1]),
            ];
            if (isNaN(coordinates[0]) || isNaN(coordinates[1])) {
              check = false;
              return;
            }
          } else {
            let coordStrArr = shapeCoords.split(';');
            if (coordStrArr.length < 4) {
              check = false;
              return;
            }
            for (let coordStr of coordStrArr) {
              let _coord = coordStr.split(',');
              let coordinates = [parseFloat(_coord[0]), parseFloat(_coord[1])];
              if (isNaN(coordinates[0]) || isNaN(coordinates[1])) {
                check = false;
                return;
              }
            }
          }
        }

        const coordinates = this._basicService.getDynamicArrayGeoValue(shape);
        if (shape) {
          if (type === DrawType.Point) {
            if (isNaN(coordinates[0]) || isNaN(coordinates[1])) {
              check = false;
              return;
            }
          } else {
            if (coordinates.length < 4) {
              check = false;
              return;
            }
            for (let coordinate of coordinates) {
              if (isNaN(coordinate[0]) || isNaN(coordinate[1])) {
                check = false;
                return;
              }
            }
          }
        }
      });
      if (!isHaveCoordFields) {
        this._toastrService.error(
          this._translateService.instant(
            'editor-widget-error_import_file_miss_coord'
          )
        );
      } else {
        if (check) {
          this.onReview.emit({ type: type, data: data });
        } else
          this._toastrService.error(
            this._translateService.instant('editor-widget-error_import_file')
          );
      }
    }
  }

  handleCancelImportExcel() {
    this.onCancel.emit();
  }

  //#endregion

  //#region Data

  private _exportExcelTemplate(objClassCode: string) {
    this._dynamicService
      .exportExcelTemplateByObjClassCode(objClassCode)
      .subscribe(
        (rs) => {
          Basic.exportExcelTemplate(rs, objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Method

  //#endregion
}
