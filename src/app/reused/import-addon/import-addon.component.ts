import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import * as XLSX from 'xlsx';
import { FileUploadModalComponent } from '../file-upload-modal/file-upload-modal.component';
import { ExportResultModalComponent } from '../export-result-modal/export-result-modal.component';
import { FilesUploadModelV2 } from '../shared/models/reused.model';
import { ToastrService } from 'ngx-toastr';
import { ImportService } from '@app/core/services/import/import.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { ExportService } from '@app/core/services/export/export.service';

@Component({
  selector: 'app-import-addon',
  templateUrl: './import-addon.component.html',
  styleUrls: ['./import-addon.component.scss'],
})
export class ImportAddOnComponent implements OnInit {
  //#region Input, Output

  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;
  @ViewChild('dropdownMenu', { static: false }) dropdownMenu!: ElementRef;


  @Input() fileTypeCode: string = 'DynamicImport';
  @Input() objClassCode: string = '';
  @Input() moduleUrl: string = '';
  @Input() searchKey: string = '';
  @Input() code: string = '';

  @Output() onImportComplete = new EventEmitter();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  excelFileData: any;
  isDropdownOpen = false;
  dropdownDirection = 'ltr';

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _importService: ImportService,
    private _exportService: ExportService,
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngOnDestroy() {}

  //#endregion

  //#region Event
  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      setTimeout(() => this.adjustDropdownPosition(), 0); 
    }
  }

  adjustDropdownPosition() {
    const menu = this.dropdownMenu.nativeElement as HTMLElement;
    const rect = menu.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    if (rect.right > viewportWidth) {
      this.dropdownDirection = 'rtl'; 
    } else {
      this.dropdownDirection = 'ltr'; 
    }
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdownToggle = (event.target as HTMLElement).closest('.dropdown-toggle');
    const dropdownMenu = this.dropdownMenu?.nativeElement.contains(target);

    // Nếu nhấp ngoài dropdown và modal, đóng dropdown
    if (!dropdownToggle && !dropdownMenu) {
      
      this.isDropdownOpen = false;
    }
  }
  handleExportExcel($event) {
    this._exportExcel(this.objClassCode, this.moduleUrl, this.searchKey, this.code);
  }

  handleExportExcelTemplate($event) {
    this.downloadSampleFile();
  }

  handleOpenImportExcelModal($event) {
    const modalTitle = 'Tải tập tin';
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(modalTitle, title, subTitle);
  }

  handleSubmitUploadFile($event) {
    this.fileUpload = [...$event?.fileUpload];
    this.fileUploaded = [...$event?.fileUploaded];

    if (!this.fileUpload || !this.fileUploaded) return;

    const formData = new FormData();
    for (const file of this.fileUpload) {
      formData.append('File', file);
    }
    this.readChooseFile();
    this._importExcelTemplate(this.objClassCode, formData, this.moduleUrl);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  private _importExcelTemplate(objClassCode: string, formData: FormData, moduleUrl: string) {
    this._importService
      .importExcelModuleSystem(objClassCode, formData, moduleUrl)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.data) {
            this._exportResultModalComponent.openAllColumn(
              this.excelFileData,
              result.data
            );
            return;
          }
          this._toastrService.error(result.message);
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.onImportComplete.emit();
          this.fileUpload = [];
          this.fileUploaded = [];
        }
      );
  }

  downloadSampleFile() {
    const fileName = `ExcelTemplate_${this.objClassCode}`;
    const url = `assets/file/ExcelImport_New/ExcelTemplate_${this.objClassCode}.xlsx`;
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
  }

  readChooseFile() {
    const file = this.fileUpload?.[0];
    if (!file) return;

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(file);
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
