import { Component, OnInit } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'file-management',
  templateUrl: './file-management.component.html',
  styleUrls: ['./file-management.component.scss'],
  providers: [FormatDatePipe]
})
export class FileManagementComponent implements OnInit {

  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _fileUpload: any;

  isValidFile: boolean = false;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _documentService: DocumentService,
  ) {
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void { }

  //#endregion

  //#region Data

  private _uploadPBDocumentFile(file) {
    this._documentService.uploadPBDocumentFile(file).subscribe(response => {
      const result = response as ApiReturnModel;
      if (!this._authService.checkInvalidResponse(result)) {
        this._toastService.info(result.message);
      } else {
        this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    });
  }

  private _deleteByPBDocumentFile(file) {
    this._documentService.deleteByPBDocumentFile(file).subscribe(response => {
      const result = response as ApiReturnModel;
      if (result.code == 0) {
        this._toastService.success(this._translateService.instant("delete-success"));
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastService.error(result.message);
        }
      }
    }, error => {
      this._toastService.error(error.message);
    });
  }

  //#endregion

  //#region Event

  handleCreateByExcel($event) {
    if (!this._fileUpload) {
      const errorMessage = this._translateService.instant("create_document_tool-file_management-import_excel-choosing_no_file_success_message");
      this._toastService.error(errorMessage);
      return;
    }
    this._uploadPBDocumentFile(this._fileUpload);
  }

  handleDeleteByExcel($event) {
    if (!this._fileUpload) {
      const errorMessage = this._translateService.instant("create_document_tool-file_management-import_excel-choosing_no_file_success_message");
      this._toastService.error(errorMessage);
      return;
    }
    this._deleteByPBDocumentFile(this._fileUpload);
  }

  handleDownloadExcelSample($event) {
    const fileName = "Excel_Sample";
    const url = "assets/file/ExcelImport_PBDocument_Sample/ExcelImport_PBDocument_Sample.xlsx"
    const link = document.createElement("a");
    link.download = fileName;
    link.href = url;
    link.click();
  }

  handleSelectFile($event) {
    const file = $event.target.files[0];
    if (!file) return;

    if (file.type !== "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
      const errorMessage = this._translateService.instant("create_document_tool-file_management-import_excel-choosing_invalid_file_error_message");
      this._toastService.error(errorMessage);
      return;
    }

    this._fileUpload = file;
    this.isValidFile = true;
    const fileName = this._fileUpload.name;
    const nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;
  }

  //#endregion

  //#region Method

  //#endregion

}