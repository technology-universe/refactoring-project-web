import { HttpClient, HttpResponse } from '@angular/common/http';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Basic } from '@app/core/lib/basic';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjFieldV2Model } from '@app/shared/models/main.model';
import { environment } from '@env/environment';
import { ToastrService } from 'ngx-toastr';
import { FileUpload } from 'primeng/fileupload';

interface UploadEvent {
  originalEvent: HttpResponse<any>;
  files: File[];
  currentFiles: File[];
}

@Component({
  selector: 'popup-smart-reader',
  templateUrl: './popup-smart-reader.component.html',
  styleUrls: ['./popup-smart-reader.component.scss'],
})
export class PopupSmartReaderComponent implements OnInit {
  //#region Binding

  @ViewChild(FileUpload) fileUploadComponent: FileUpload;

  @Input() objClassCode: string;
  @Input() objFields: ObjFieldV2Model[] = [];

  @Output() onSubmit = new EventEmitter();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly DRT_API_URL = environment.DRT_API_URL;

  //#endregion

  //#region Variables

  selectedTemplateId;
  templates = [];
  selectedFile: File;
  detectedData;

  dialogOcrVisible = false;

  pdfSrc: SafeResourceUrl; // To store the PDF data

  //#endregion

  //#region Constructor

  constructor(
    private _http: HttpClient,
    private _toastrService: ToastrService,
    private _sanitizer: DomSanitizer
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleTriggerSelectFile($event) {
    this.fileUploadComponent.choose();
  }

  handleTriggerUploadFile($event) {
    this.fileUploadComponent.upload();
  }

  handleTriggerClearFile($event) {
    this.fileUploadComponent.clear();
    this.fileUploadComponent.clearIEInput();
    this.fileUploadComponent.clearInputElement();
  }

  handleUpload($event) {
    const data = new FormData();
    data.append('file', this.selectedFile);
    data.append('templateId', this.selectedTemplateId);
    this._uploadFile(data);
  }

  handleSelectFile($event: UploadEvent) {
    const file = $event.currentFiles?.[0];
    this.selectedFile = file;
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const url = e.target.result; // Set the PDF source to the base64 string
        this.pdfSrc = this._sanitizer.bypassSecurityTrustResourceUrl(
          url.toString()
        );
      };
      reader.readAsDataURL(file); // Read the file as a data URL
    }
  }

  handleRemove($event) {
    this.detectedData = undefined;
    this.selectedFile = undefined;
    this.pdfSrc = undefined;
  }

  handleSubmit($event) {
    this.onSubmit.emit(this.detectedData);
    this.dialogOcrVisible = false;
  }

  //#endregion

  //#region Remote

  private _uploadFile(data: FormData) {
    this._http
      .post<ApiReturnModel>(
        `${this.DRT_API_URL}auth/ocr/information-extraction`,
        data
      )
      .subscribe(
        (response) => {
          if (response.code === 1) {
            this.detectedData = response.data;
            const objData = {};
            Object.entries(this.detectedData).forEach(([k, v]) => {
              const key = Basic.uppercaseFirstLetter(k);
              const field = this.objFields.find(
                (objField) => Basic.uppercaseFirstLetter(objField.code) === key
              );
              if (!field) return;
              const value =
                field.dataType === 'Date'
                  ? this.parseVietnameseDate(v)
                  : ['int', 'long', 'double', 'float', 'decimal'].includes(
                        field.dataType
                      )
                    ? Number(v.toString().replace(',', '.'))
                    : v;
              if (value) objData[key] = value;
            });
            this.detectedData = objData;
            this._toastrService.success(response.message);
          } else {
            this._toastrService.error('Không thể trích xuất thông tin!');
          }
        },
        (error) => console.error
      );
  }

  private _loadTemplates() {
    this._http
      .get<ApiReturnModel>(
        `${this.DRT_API_URL}auth/ocr/templates-extraction?ObjClassCode=${this.objClassCode}`
      )
      .subscribe(
        (response) => {
          this.templates = response.code === 1 ? response.data : [];
        },
        (error) => console.error
      );
  }

  //#endregion

  //#region Operators

  openDialog() {
    this.detectedData = undefined;
    this.templates = [];
    this.selectedTemplateId = undefined;
    this.selectedFile = undefined;
    this.pdfSrc = undefined;
    this._loadTemplates();
    if (this.dialogOcrVisible === true) return;

    this.dialogOcrVisible = true;
  }

  hasOCRValue(data: Object) {
    if (!data) return false;
    return Object.values(data).some((value) => value);
  }

  parseVietnameseDate(dateStr) {
    if (!dateStr) return '';

    const normalized = dateStr
      .toLowerCase()
      .replace(/[\u200B-\u200D\uFEFF]/g, '') // Xóa ký tự ẩn
      .trim();

    // Mẫu 1: "ngày 22 tháng 10 năm 2023"
    const pattern1 = /ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/;
    const match1 = normalized.match(pattern1);

    if (match1) {
      const day = match1[1].padStart(2, '0');
      const month = match1[2].padStart(2, '0');
      const year = match1[3];
      return `${year}-${month}-${day}`;
    }

    // Mẫu 2: "22/10/2023" hoặc "22-10-2023"
    const pattern2 = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/;
    const match2 = normalized.match(pattern2);

    if (match2) {
      const day = match2[1].padStart(2, '0');
      const month = match2[2].padStart(2, '0');
      const year = match2[3];
      return `${year}-${month}-${day}`;
    }

    // Mẫu 3: "22 tháng 10 năm 2023" (không có "ngày")
    const pattern3 = /(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/;
    const match3 = normalized.match(pattern3);

    if (match3) {
      const day = match3[1].padStart(2, '0');
      const month = match3[2].padStart(2, '0');
      const year = match3[3];
      return `${year}-${month}-${day}`;
    }

    // Không khớp → trả về null
    return null;
  }

  //#endregion
}
