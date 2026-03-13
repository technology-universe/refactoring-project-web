import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PlanService } from '@app/pages/inspection/shared/services/plan.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ViewAttachFileModalComponent } from '../view-attach-file-modal/view-attach-file-modal.component';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';
import { FileType } from '@app/reused/shared/models/reused.model';
import { Basic } from '@app/core/lib/basic';
import { ExportService } from '@app/core/services/export/export.service';
import { ValueTargetService } from '@app/pages/indicators/shared/services/value-target.service';
@Component({
  selector: 'file-upload-modal',
  templateUrl: './file-upload-modal.component.html',
  styleUrls: ['./file-upload-modal.component.scss'],
})
export class FileUploadModalComponent implements OnInit {
  // TODO i18ndev
  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @Output() submit = new EventEmitter<any>();
  @Input() size: string = 'md';
  @Input() fileTypeCode: string = '';
  @Input() type: string = '';
  @Input() fileData: FilesUploadModelV2[] = [];
  @Input() files: File[] = [];
  @Input() multiple: boolean = true;
  @Input() isViewer: boolean = false;
  @Input() objClassCode: string = '';
  @Input() version: string = '';
  @Input() isShowButton: boolean = true;
  @Input() planId: string = '';
  @Input() planDetail: any;

  private _inputFileElement: HTMLInputElement;

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  isDisabledSubmitImport: boolean = false;

  modalTitle: string;
  title: string;
  subTitle: string;
  uploadElement: any;
  inputValue: string = '';

  acceptFilesInput: string;
  allowedFileList: string[] = [];
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];
  fileType: FileType;
  isDisabled: boolean = true;
  isReset: boolean = false;
  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private planService: PlanService,
    private authService: AuthService,
    public fileUploadService: FileUploadService,
    private _exportService: ExportService,
    private valueTargetService: ValueTargetService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {}

  validateFileType() {
    const fileTypeDict = {
      office: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ],
      word: [
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
      excel: [
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ],
      pdf: ['application/pdf'],
      imageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
      videoTypes: ['video/mp4', 'video/webm'],
    };
    let typeList = this.type.split(',');
    this.allowedFileList = [];
    for (const fileType of typeList) {
      this.allowedFileList = this.allowedFileList.concat(
        fileTypeDict[fileType]
      );
    }
    this.acceptFilesInput = this.allowedFileList.toString();
  }

  getExtension() {
    if (this.fileTypeCode) {
      this.fileUploadService.getExtension(this.fileTypeCode).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.fileType = result.data.find(
              (d) => d?.code?.toLowerCase() == this?.fileTypeCode?.toLowerCase()
            );
            this.acceptFilesInput = !this.type
              ? this.fileType?.fileExtensions
              : this.acceptFilesInput;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
    } else {
      this.fileType = null;
    }
  }

  getExtensionName(fileExtesionTypes: string) {
    const extensions = fileExtesionTypes.split(',');
    const extensionNames = [];
    if (
      this.type.includes('excel') ||
      extensions.some((extension) => extension.includes('.xls'))
    )
      extensionNames.push('Excel');
    if (
      this.type.includes('word') ||
      extensions.some((extension) => extension.includes('.doc'))
    )
      extensionNames.push('Word');
    if (
      this.type.includes('pdf') ||
      extensions.some((extension) => extension.includes('.pdf'))
    )
      extensionNames.push('PDF');
    if (
      this.type.includes('image') ||
      extensions.some(
        (extension) =>
          extension.includes('.jpg') ||
          extension.includes('.jpeg') ||
          extension.includes('.png') ||
          extension.includes('.gif')
      )
    )
      extensionNames.push('Hình ảnh');
    if (
      this.type.includes('video') ||
      extensions.some(
        (extension) => extension.includes('.mp4') || extension.includes('.webm')
      )
    )
      extensionNames.push('Video');
    return extensionNames.join(', ');
  }

  clickLink() {
    const data = {
      fileUpload: this.fileUpload,
      fileUploaded: this.fileUploaded,
    };
    this.submit.emit(data);
    this.close();
  }
  handleExportExcelTemplateV2($event) {
    this.downloadFile(this.objClassCode);
  }
  downloadFile(objClassCode: string) {
    this._exportService.downloadFile(objClassCode).subscribe(
      (rs) => {
        Basic.exportExcel(rs, objClassCode);
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  handleExportExcelTemplateV1($event) {
    this.downloadSampleFile();
  }
  downloadSampleFile() {
    const fileName = `ExcelTemplate_${this.objClassCode}`;
    const url = `assets/file/ExcelImport_New/ExcelTemplate_${this.objClassCode}.xlsx`;
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    link.click();
  }
  handleDownloadTemplateImportData($event) {
    this.valueTargetService.downloadTemplate(this.planId).subscribe(
      (rs) => {
        if (rs.type === 'application/json') {
          rs.text().then((text) => {
            const response = JSON.parse(text) as ApiReturnModel;
            this.toast.error(response.message);
          });
          return;
        }
        Basic.exportExcelTemplate(rs, this.planDetail.name);
      },
      (error) => {
        this.toast.error(error.message);
        //   }
      }
    );
  }
  open(modalTitle, title = '', subTitle = '') {
    this.isDisabled = true;
    this.isReset = false;
    this.modalTitle = modalTitle;
    this.title = title;
    this.subTitle = subTitle;
    this.modalReference = this.modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );

    this.resetAttrValueUpload();
    this.fileUploaded = [...this.fileData];
    this.fileUpload = [...this.files];
    // nếu đã chọn file nhưng chưa bấm xác nhận.
    if (this.fileUploaded.length > 0) {
      this.isDisabled = false;
    }

    if (this.type) {
      this.validateFileType();
    }
    this.getExtension();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  refresh() {
    this.isReset = true;
    this.fileUpload = [];
    this.fileUploaded = [];
    this.resetAttrValueUpload();
    this.resetInputFileElement();
  }

  resetInputFileElement() {
    if (this._inputFileElement) this._inputFileElement.value = this.inputValue;
  }

  close() {
    this.fileUpload = [];
    this.fileUploaded = [];
    this.modalReference.close();
  }

  deleteFile(fileName: string) {
    this.isDisabled = false;
    this.fileUploaded = this.fileUploaded.filter(
      (item) => item.fileName !== fileName
    );
    this.fileUpload = this.fileUpload.filter((item) => item.name !== fileName);
    this.resetAttrValueUpload();
    this.resetInputFileElement();
  }

  onFileSelected($event) {
    this._inputFileElement = $event.target;
    this.isDisabled = true;
    if (!this.multiple) {
      // this.refresh();
      // // this.resetAttrValueUpload();
      this.isReset = true;
      this.fileUpload = [];
      this.fileUploaded = [];
    }
    for (let item of $event.target.files) {
      let type = item?.type;
      let size = item?.size;
      //rename input
      let fileName = Basic.removeAllSpaces(item.name);
      //check file extension + size
      const fileExtension = item?.name?.split('.')?.pop();
      const uploadSize = Number(this.fileType.uploadSize);
      if (this.type) {
        if (!this.allowedFileList.includes(item.type)) {
          this.toast.error(
            this.translate
              .instant('file-upload-invalid_type_by_name')
              .replace('{name}', fileName)
              .replace('{extension}', this.type)
          );
          return;
        }
      } else {
        if (
          !this.fileType.fileExtensions
            .toLowerCase()
            .includes(fileExtension.toLowerCase())
        ) {
          this.toast.error(
            this.translate
              .instant('file-upload-invalid_type_by_name')
              .replace('{name}', fileName)
              .replace('{extension}', this.fileType.fileExtensions)
          );
          return;
        }
      }
      if (!isNaN(uploadSize) && size / 1024 > uploadSize) {
        this.toast.error(
          this.translate
            .instant('file-upload-invalid_size_by_name')
            .replace('{name}', fileName)
            .replace('{uploadSize}', uploadSize)
        );
        return;
      }

      let fileInfo = {
        fileURL: null,
        downloadFileURI: null,
        fileName: this.randomId() + '_' + fileName.replace(/\s/g, '_'),
        type: type,
        name: fileName.replace(/\s/g, '_'),
        fileSize: item.size,
      } as FilesUploadModelV2;
      this.fileUploaded.push(fileInfo);
      this.fileUpload.push(new File([item], fileInfo.fileName, { type: type }));
    }
    this.isDisabled = false;
    // this.resetAttrValueUpload();
    if (!this.multiple) {
      this.resetAttrValueUpload();
      this.resetInputFileElement();
    }
  }

  resetAttrValueUpload() {
    this.inputValue = '';
  }

  // generate unique id
  randomId(): string {
    const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
    return uint32.toString(16);
  }

  openDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }
}
