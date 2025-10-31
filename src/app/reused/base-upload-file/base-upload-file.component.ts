import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Destroyable, takeUntilDestroyed } from '../../core/utils/take-until-destroyed';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BaseApiService } from '../../core/services/dynamic/base-api.service';
import { environment } from '../../../environments/environment';
import { BaseUploadFileModel, BaseUploadFileOutputModel } from './base-upload-file.model';
import { saveAs } from 'file-saver';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Destroyable()
@Component({
  selector: 'base-upload-file',
  templateUrl: './base-upload-file.component.html',
  styleUrls: ['./base-upload-file.component.scss']
})

export class BaseUploadFileComponent implements OnInit {
  @ViewChild('multiUploadFileModal') modalBaseUploadFile: any;
  @Input() objId: string = '';
  @Input() fileTypeCode: string = 'Avatar';
  @Input() title: string = '';
  @Output() onSave = new EventEmitter<BaseUploadFileOutputModel | undefined>();
  
  API = environment.SYSTEM_API_URL;
  FILE_UPLOAD = 'File/uploadNew';
  FILE_DOWNLOAD = 'File/downloadNew/{FileTypeCode}/{FileName}';
  SYS_FILE_TYPE = 'SysFileType';
  SYS_FILE = 'SysFile';
  
  isVisibleUpload = false;
  officialFiles: BaseUploadFileModel[] = [];
  backupFiles: BaseUploadFileModel[] = [];
  tempAddFiles: BaseUploadFileModel[] = [];
  tempDelFiles: string[] = [];
  fileList: File[] = [];
  fileType!: string;
  fileSize!: number;
  numOfFiles: number = 0;
  editKey: string | null = null;
  modalReference: NgbModalRef;

  constructor(
    private _toastrService: ToastrService,
    private translate: TranslateService,
    private baseApiService: BaseApiService,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.loadFileType();
  } 

  startEdit(key: string): void {
    this.editKey = key;
  }

  stopEdit(): void {
    this.editKey = null;
  }

  loadFileType() {
    if (!this.fileTypeCode || this.fileTypeCode == '') {
      this.numOfFiles = 0;
      this._toastrService.error(this.translate.instant('alert-file-type-not-config'));
      return;
    }
    this.baseApiService.getList(this.API, this.SYS_FILE_TYPE, 'name', 'asc', '', '&code='+this.fileTypeCode).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
      let result = resp as ApiReturnModel;
      if (result.code === 0) {
        if (result.data.length > 0) {
          let obj = result.data[0];
          this.fileType = obj.fileExtensions;
          this.fileSize = Number(obj.uploadSize);
          this.loadFiles();
        }
      } else {
        this._toastrService.error(result.message);
      }
    },error: err => {
      this._toastrService.error(err.message);
    }});
  }

  loadFiles() {
    if (!this.objId || this.objId == '') {
      this.numOfFiles = 0;
      return;
    }
    let extendUrl = '&fileTypeCode=' + this.fileTypeCode + '&objId=' + this.objId;
    this.baseApiService.getList(this.API, this.SYS_FILE, 'name', 'asc', '', extendUrl).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
      let result = resp as ApiReturnModel;
      if (result.code === 0) {
        // this.changeNumOfFiles.emit(result.data.length);
        this.numOfFiles = result.data.length;
        if (result.data.length > 0) {
          result.data.forEach((item: any) => {
            let downloadFileURI = this.API.concat(this.FILE_DOWNLOAD.replace('{FileTypeCode}', this.fileTypeCode).replace('{FileName}', item.name));
            let obj: BaseUploadFileModel = {
              id: item.id,
              downloadFileURI: downloadFileURI,
              fileName: item.name,
              fileSize: item.size,
              type: item.mimeType,
              name: item.nameAlias,
              status: 1
            };  
            this.officialFiles.push(obj);
            this.backupFiles.push(obj);
          });
        }
      } else {
        // this.changeNumOfFiles.emit(0);
        this.numOfFiles = 0;
        this._toastrService.error(result.message);
      }
    },error: err => {
      // this.changeNumOfFiles.emit(0);
      this.numOfFiles = 0;
      this._toastrService.error(err.message);
    }});
  }

  displayFileSize(size: number): string {
    let nSize, type;
    if (size > 1024*1024) {
      nSize = size / (1024*1024);
      type = 'GB';
    }
    else if (size > 1024) {
      nSize = size / 1024;
      type = 'MB';
    }
    else {
      nSize = size;
      type = 'KB';
    }
    return `${nSize} ${type}`;
  }

  openUploadFileModal() {
    this.isVisibleUpload = true;
    this.modalReference = this.modalService.open(this.modalBaseUploadFile, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: 'lg',
    });
  }

  private validateFile(file: File): boolean {
    const isDuplicate = this.officialFiles.some(existingFile =>
      existingFile.fileName === file.name && Number(existingFile.fileSize) === file.size
    );
    if (isDuplicate) {
      this._toastrService.error(this.translate.instant('file-upload-existed').replace('{name}', file.name));
      return false;
    }
    let ext = '.' + file.name.split('.').pop(); 
    const _type = this.fileType.split(',');
    if(!_type.includes(ext)){
      this._toastrService.error(this.translate.instant('file-upload-invalid_type_by_name').replace('{name}', file.name).replace('{extension}', this.fileType));
      return false;
    }
    if(this.fileSize > 0 && file.size && file.size > (this.fileSize * 1024)){
      this._toastrService.error(this.translate.instant('file-upload-invalid_size_by_name_1').replace('{name}', file.name)
        .replace('{uploadSize}', this.displayFileSize(this.fileSize)));
      return false;
    }
    this.fileList = this.fileList.concat(file);
    return true;
  }

  onChangeFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    const files: File[] = Array.from(input.files || []);
        
    files.forEach(file => {
      if (this.validateFile(file)) {
        const index1 = this.officialFiles.findIndex((f) => f.fileName === file.name);
        if (index1 === -1) {
          const obj: BaseUploadFileModel = {
            id: '',
            name: file.name,
            fileName: file.name,
            fileSize: file.size,
            file: file,
            status: 0
          };
          this.officialFiles.push(obj);
          this.tempAddFiles.push(obj);
        }
      }
    });
    this.officialFiles = [...this.officialFiles];
    this.numOfFiles = this.officialFiles.length;
  }

  save() {
    if (this.fileTypeCode != '' && (this.tempAddFiles.length > 0 || this.tempDelFiles.length > 0)) {
      const output: BaseUploadFileOutputModel = {
        fileTypeCode: this.fileTypeCode,
        addList: this.tempAddFiles,
        deleteList: this.tempDelFiles
      }
      this.onSave.emit(output);
    }
    else {
      this.onSave.emit(undefined);
    }
    this.isVisibleUpload = false;
    this.modalReference.close();
  }

  cancel() {
    this.officialFiles = this.backupFiles;
    this.numOfFiles = this.backupFiles.length;
    this.tempAddFiles = [];
    this.tempDelFiles = [];
    this.fileList = [];
    this.isVisibleUpload = false;
    this.modalReference.close();
  }
  
  deleteFile(data: BaseUploadFileModel){
    const index1 = this.officialFiles.findIndex((f) => f.fileName === data.fileName);
    if (index1 !== -1) {
      this.officialFiles.splice(index1, 1);
    }
    this.officialFiles = [...this.officialFiles];
    this.numOfFiles = this.officialFiles.length;
    const index2 = this.tempAddFiles.findIndex((f) => f.fileName === data.fileName);
    if (index2 !== -1) {
      this.tempAddFiles.splice(index2, 1);
    }
    const index5 = this.fileList.findIndex((f) => f.name === data.fileName);
    if (index5 !== -1) {
      this.fileList.splice(index5, 1);
    }
    if (data.id && data.id != '' && data.status === 1) {
      const index4 = this.tempDelFiles.findIndex((f) => f === data.id);
      if (index4 === -1) {
        this.tempDelFiles.push(data.id);
      }
    }
  }

  downloadFile(data: BaseUploadFileModel) {
    if (data.file) {
      saveAs(data.file, data.fileName);
    }
    else if (data.downloadFileURI) {
      this.baseApiService.downloadFile(data.downloadFileURI).pipe(takeUntilDestroyed(this)).subscribe({ next: (resp) => {
        saveAs(resp, data.fileName);
      },error: err => {
        this._toastrService.error(err.message);
      }});
    }
    else {
      this._toastrService.error(this.translate.instant('file-download-invalid'));
    }
  }

}
