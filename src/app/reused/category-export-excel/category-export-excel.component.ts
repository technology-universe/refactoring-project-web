import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@app/core/lib/basic';
import { ExportService } from '@app/core/services/export/export.service';

@Component({
  selector: 'app-category-export-excel',
  templateUrl: './category-export-excel.component.html',
  styleUrls: ['./category-export-excel.component.scss'],
})
export class CategoryExportExcelComponent implements OnInit {
  //#region Input, Output


  @Input() fileTypeCode: string = 'DynamicImport';
  @Input() objClassCode: string = '';
  @Input() moduleUrl: string = '';
  @Input() searchKey: string = '';
  @Input() code: string = '';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _exportService: ExportService,
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngOnDestroy() {}

  //#endregion

  //#region Event

  handleExportExcel($event) {
    this._exportExcel(this.objClassCode, this.moduleUrl, this.searchKey, this.code);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  private _exportExcel(objClassCode: string, moduleUrl: string, searchKey: string, code: string) {
      this._exportService.exportExcel(objClassCode,moduleUrl,searchKey,code).subscribe(
        (rs) => {
          Basic.exportExcel(rs, objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
    }
  //#endregion
}
