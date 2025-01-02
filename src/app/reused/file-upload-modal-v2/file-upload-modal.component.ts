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
import { FileType, FilesUploadModel } from '../shared/models/reused.model';
import { ViewAttachFileModalComponent } from '../view-attach-file-modal/view-attach-file-modal.component';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';

@Component({
  selector: 'file-upload-modal-v2',
  templateUrl: './file-upload-modal.component.html',
  styleUrls: ['./file-upload-modal.component.scss'],
})
export class FileUploadModalV2Component implements OnInit {
  // TODO i18ndev
  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @Output() submit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Input() size: string = 'md';
  @Input() fileType: string = '';
  @Input() type: string = '';
  @Input() fileData: FilesUploadModel[] = [];
  @Input() multiple: boolean = true;
  @Input() isViewer: boolean = false;

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  isDisabledSubmitImport: boolean = true;

  modalTitle: string;
  title: string;
  subTitle: string;
  uploadElement: any;
  inputValue: string = '';
  private _inputFileElement: HTMLInputElement;

  fileTypeModel: FileType;
  acceptFilesInput: string;
  allowedFileList: string[] = [];
  filesUpload: any[] = [];
  fileUploaded: FilesUploadModel[] = [];

  constructor(
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal,
    private planService: PlanService,
    private authService: AuthService,
    public fileUploadService: FileUploadService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  ngOnInit(): void {
    this.validateFileType();
  }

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
      powerpoint: [
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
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
    if (this.fileType) {
      this.fileUploadService.getExtension(this.fileType).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.fileTypeModel = result.data.find(
              (d) => d?.code?.toLowerCase() == this.fileType?.toLowerCase()
            );
            this.acceptFilesInput =
              this.fileTypeModel?.fileExtensions ?? this.acceptFilesInput;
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
      this.fileTypeModel = null;
    }
  }

  clickLink() {
    //----
    for (let item of this.filesUpload) {
      if (!this.allowedFileList.includes(item.type)) {
        this.toast.error(`Tập tin ${item.name} chưa đúng định dạng.`);
        return;
      }
    }

    //----
    if (this.filesUpload.length === 0) {
      this.submit.emit(this.fileUploaded);
      this.modalReference.close();
      return;
    }

    //----
    this.isDisabledSubmitImport = true;
    this.planService.uploadFile(this.filesUpload, this.fileType).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.fileUploaded = this.fileUploaded.filter(
            (item) => item.downloadFileURI !== null
          );
          this.fileUploaded = this.fileUploaded.concat(result.data);

          this.submit.emit(this.fileUploaded);
          this.modalReference.close();

          this.toast.success(
            `${this.fileUploaded.length} tập tin tải lên thành công.`
          );
          this.isDisabledSubmitImport = false;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
          this.isDisabledSubmitImport = false;
        }
      },
      (error) => {
        this.toast.error(error.message);
        this.isDisabledSubmitImport = false;
      }
    );
  }

  open(modalTitle, title = '', subTitle = '') {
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
    if (this.fileData.length > 0) {
      this.fileUploaded = [...this.fileData];
      this.filesUpload = [];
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
    this.filesUpload = [];
    this.fileUploaded = [];
    this.resetAttrValueUpload();
    this.resetInputFileElement();
  }

  close() {
    this.filesUpload = [];
    this.fileUploaded = [];
    this.modalReference.close();
  }

  deleteFile(fileName: string) {
    this.onDelete.emit(this.fileUploaded);
    this.fileUploaded = this.fileUploaded.filter(
      (item) => item.fileName !== fileName
    );
    this.filesUpload = this.filesUpload.filter(
      (item) => item.name !== fileName
    );
    this.resetAttrValueUpload();
    this.resetInputFileElement();
  }

  onFileSelected($event) {
    this._inputFileElement = $event.target;
    this.isDisabledSubmitImport = false;
    if (!this.multiple) {
      // this.refresh();
      // this.resetAttrValueUpload();
      this.filesUpload = [];
      this.fileUploaded = [];
    }
    for (let item of $event.target.files) {
      const file = item;
      const nextSibling = $event?.target?.nextElementSibling;
      const defaultTitle = this.translate.instant(
        'global_records-choosing-file'
      );
      if (nextSibling) nextSibling.innerText = file?.name ?? defaultTitle;
      if (!file) return;

      const extension = this.fileTypeModel.fileExtensions;
      const uploadSize = Number(this.fileTypeModel.uploadSize);

      // Check File extension
      const fileExtension = file?.name?.split('.')?.pop();
      if (!extension.includes(fileExtension?.toLowerCase())) {
        this.toast.error(
          this.translate
            .instant('digitized-records-import_invalid_file')
            .replace('{extension}', extension)
        );
        this.isDisabledSubmitImport = true;
        return;
      }

      // Check File size
      if (!isNaN(uploadSize) && file?.size / 1024 > uploadSize) {
        this.toast.error(
          this.translate
            .instant('digitized-records-import_invalid_file_size')
            .replace('{uploadSize}', uploadSize)
        );
        this.isDisabledSubmitImport = true;
        return;
      }

      // let type = item?.type;
      // let size = item?.size;
      // //rename input
      // let fileName = Basic.removeAllSpaces(item.name);
      // //check file extension + size
      // const fileExtension = item?.name?.split('.')?.pop();
      // const uploadSize = Number(this.fileTypeModel.uploadSize);
      // if(this.type){
      //   if (!this.allowedFileList.includes(item.type)) {
      //     this.toast.error(this.translate.instant("file-upload-invalid_type_by_name")
      //     .replace('{name}', fileName)
      //     .replace('{extension}', this.type));
      //     return;
      //   }
      // }else{
      //   if(!this.fileTypeModel.fileExtensions.toLowerCase().includes(fileExtension.toLowerCase())){
      //     this.toast.error(this.translate.instant("file-upload-invalid_type_by_name")
      //     .replace('{name}', fileName)
      //     .replace('{extension}', this.fileTypeModel.fileExtensions));
      //     return;
      //   }
      // }
      // if (!isNaN(uploadSize) && (size / 1024) > uploadSize) {
      //   this.toast.error(this.translate.instant("file-upload-invalid_size_by_name")
      //   .replace('{name}', fileName)
      //   .replace('{uploadSize}', uploadSize));
      //   return;
      // }

      let fileInfo = {
        downloadFileURI: null,
        fileName: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        type: item.type,
        name: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        fileSize: item.size,
      } as FilesUploadModel;
      this.fileUploaded.push(fileInfo);
      this.filesUpload.push(
        new File([item], fileInfo.fileName, { type: fileInfo.type })
      );
    }
    if (!this.multiple) {
      this.resetAttrValueUpload();
      this.resetInputFileElement();
    }
  }
  resetInputFileElement() {
    if (this._inputFileElement) this._inputFileElement.value = this.inputValue;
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
