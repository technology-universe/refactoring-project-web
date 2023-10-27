import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ESRReportForm } from '@app/shared/models/main.model';
import { FileUploadComponent } from '@reused/file-upload/file-upload.component';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Validator } from '@app/core/lib/validator';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild(FileUploadComponent) fileUploadComponent: FileUploadComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  form: FormGroup;
  get code() {
    return this.form.get('code');
  }
  get name() {
    return this.form.get('name');
  }
  get description() {
    return this.form.get('description');
  }
  // get dueDate() {
  //   return this.form.get('dueDate');
  // }
  get excelTemplateURL() {
    return this.form.get('excelTemplateURL');
  }

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  showingData: ESRReportForm = new ESRReportForm();

  // file
  file: FilesUploadModelV2;
  fileTemp: File;
  fileUploadName: string = ""; // name file chosed
  fileTypeCode: string = "ESRReportForm";
  //#endregion

  //#region Constructor

  constructor(
    private fileUploadService: FileUploadService,
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
    this.form = new FormGroup({
      code: new FormControl('', [
        Validators.required,
        Validator.CodePlusValidator,
      ]),
      name: new FormControl('', [Validators.required]),
      description: new FormControl('', [Validators.maxLength(250)]),
      // dueDate: new FormControl(''),
      excelTemplateURL: new FormControl(''),
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkPageType();
  }

  //#endregion

  //#region Data

  loadData(id: string) {
    this._mainService.ESRReportForm_GetById(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.form.setValue({
            code: this.showingData.code ? this.showingData.code : '',
            name: this.showingData.name ? this.showingData.name : '',
            description: this.showingData.description ? this.showingData.description : '',
            dueDate: this.showingData.dueDate ? this.showingData.dueDate : '',
            excelTemplateURL: this.showingData.excelTemplateURL  ? this.showingData.excelTemplateURL : '',
          });
          this.fileUploadName = this.showingData.excelTemplateURL  ? this.showingData.excelTemplateURL : '',
          this.code.disable();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  create(data: ESRReportForm) {
    this._mainService.ESRReportForm_Create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-create_success'
            )
          );
          this.back();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  update(id: string, data: ESRReportForm) {
    this._mainService.ESRReportForm_Update(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-update_success'
            )
          );
          this.back();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleOpenUploadFileModal() {
    this.fileUploadComponent.open();
  }

  handleUploadFile($event) {
    const file = $event;
    if (!file) return;
    this.fileTemp = file;
    this.fileUploadName = this.fileTemp.name;
    this.excelTemplateURL.setValue(this.fileUploadName);
    this.fileUploadComponent.close();
  }

  handleSubmit() {
    if(this.fileTemp){
      this.fileUploadService.uploadFile(this.fileTemp, this.fileTypeCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.file = result.data[0];
          let fileUrl = this.file.downloadFileURI;
          this.excelTemplateURL.setValue(fileUrl);
          const data = this.form.value;
          if (this.isCreatePage) {
            this.create(data);
          } else {
            this.update(this.dataId, data);
          }
        } else {
          if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
        }
      }, error => {
        this._toastService.error(error.message);
      })
    }else{
      const data = this.form.value;
      if (this.isCreatePage) {
        this.create(data);
      } else {
        this.update(this.dataId, data);
      }
    }
  }

  handleBackToPreviousPage() {
    this.back();
  }

  //#endregion

  //#region Method

  checkPageType() {
    // file
    this.fileTemp = null;
    this.fileUploadName = '';
    if (this.dataId) {
      this.isCreatePage = false;
      this.loadData(this.dataId);
    } else this.isCreatePage = true;
  }

  back() {
    this._basicService.backToPreviousPage('report-form-management');
  }

  //#endregion
}
