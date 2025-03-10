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
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';

@Component({
  selector: 'create-file-upload-modal',
  templateUrl: './create-file-upload-modal.component.html',
  styleUrls: ['./create-file-upload-modal.component.scss'],
})
export class CreateFileUploadModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @Output() onCreateSubmit = new EventEmitter<any>();
  @Output() onUpdateSubmit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Input() size: string = 'md';
  @Input() fileType: string = '';
  @Input() fileTypeCode: string = '';
  @Input() type: string = '';
  @Input() dataCode: string = '';
  @Input() fileData: FilesUploadModelV2;
  @Input() multiple: boolean = false;
  @Input() isViewer: boolean = false;
  @Input() currentObjFields: LayerFieldsModel[] = [];

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  isCreatePage: boolean = true;
  _returnData: object = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  _notShowingEditorFields = [
    'filesize',
    'filetype',
    'fileurl',
    'createdat',
    'updatedat',
  ];

  isShowLoading: boolean = false;
  dataId: string = '';
  showingData: FilesUploadModelV2 = new FilesUploadModelV2();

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
  acceptFilesLabel: string;
  allowedFileList: any[] = [];
  filesUpload: any[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  //#endregion

  //#region Constructor

  constructor(
    public _toastService: ToastrService,
    public _translateService: TranslateService,
    private modalService: NgbModal,
    private _inspectionPlanDocService: PlanService,
    private _authService: AuthService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.validateFileType();
  }

  //#endregion

  //#region Event

  handleUploadFile() {
    if (!this._returnData['Name']?.value) {
      this._toastService.error('Vui lòng nhập tên.');
      return;
    }

    //----
    for (let item of this.filesUpload) {
      if (
        item?.type &&
        this.allowedFileList?.every((file) => !file.value?.includes(item.type))
      ) {
        this._toastService.error(`Tập tin ${item.name} chưa đúng định dạng.`);
        return;
      }
    }

    //----
    if (this.filesUpload.length === 0) {
      this.submitData(null);
      this.close();
      return;
    } else if (!this.filesUpload[0]?.type) {
      this.submitData(this.filesUpload[0]);
      this.close();
      return;
    }

    //----
    this.isDisabledSubmitImport = true;
    this._inspectionPlanDocService
      .uploadFile(this.filesUpload, this.fileType)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const fileUploaded = result.data[0];
            // this.fileUploaded = this.fileUploaded.filter(
            //   (item) => item.downloadFileURI !== null
            // );
            // this.fileUploaded = this.fileUploaded.concat(result.data);

            this.submitData(fileUploaded);

            this.close();

            // this._toastService.success(
            //   `${this.fileUploaded.length} tập tin tải lên thành công.`
            // );
            this.isDisabledSubmitImport = false;
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastService.error(result.message);
            this.isDisabledSubmitImport = false;
          }
        },
        (error) => {
          this._toastService.error(error.message);
          this.isDisabledSubmitImport = false;
        }
      );
  }

  handleSelectFile($event) {
    if (!this.multiple) {
      this.refresh();
    }
    for (let item of $event.target.files) {
      let fileInfo = {
        downloadFileURI: null,
        fileName: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        type: item.type,
        name: this.randomId() + '_' + item.name.replace(/\s/g, '_'),
        fileSize: item.size,
      } as FilesUploadModelV2;
      this.fileUploaded.push(fileInfo);
      this.filesUpload.push(
        new File([item], fileInfo.fileName, { type: fileInfo.type })
      );
      this._returnData['FileName'].value = fileInfo.fileName;
    }
    this.resetAttrValueUpload();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Data

  private _create(data) {
    if (!this.dataCode) {
      const submitData = {};
      Object.entries(data).forEach(([key, value]) => {
        submitData[key.toLowerFirstLetter()] = value;
        return submitData;
      });
      submitData['tempId'] = this.randomId();
      this.onCreateSubmit.emit(submitData);
      return;
    }

    this._inspectionPlanDocService.createInspectionPlanDoc(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.onCreateSubmit.emit();
          this._toastService.success(
            this._translateService.instant('global_create_success')
          );
          this.close();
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

  private _update(id: string, data) {
    if (!this.dataCode) {
      const submitData = {};
      Object.entries(data).forEach(([key, value]) => {
        submitData[key.toLowerFirstLetter()] = value;
        return submitData;
      });
      submitData['tempId'] = this.dataId;
      this.onUpdateSubmit.emit(submitData);
      return;
    }

    this._inspectionPlanDocService.updateInspectionPlanDoc(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.onUpdateSubmit.emit();
          this._toastService.success(
            this._translateService.instant('global_update_success')
          );
          this.close();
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

  private _loadData(id: string) {
    if (!this.dataCode) {
      this.inputValue = this.showingData.fileName;
      this.fileUploaded = this.showingData?.fileURL ? [this.showingData] : [];
      this.filesUpload = [...this.fileUploaded];
      this.filterNotInputFields();
      return;
    }

    this._inspectionPlanDocService.getInspectionPlanById(id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          result.data.code = {
            code: result?.data?.code ?? '',
          };
          this.showingData = result.data;
          this.inputValue = this.showingData.fileName;
          this.fileUploaded = this.showingData?.fileURL
            ? [this.showingData]
            : [];
          this.filesUpload = [...this.fileUploaded];
          this.filterNotInputFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this.isShowLoading = false;
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  submitData(fileUploaded) {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData(fileUploaded);
      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastService,
        this._translateService
      );
    }
  }

  validateFileType() {
    const fileTypeDict = {
      office: {
        label: 'Word, Excel, PDF',
        value: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
      },
      word: {
        label: 'Word',
        value: [
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
      },
      excel: {
        label: 'Excel',
        value: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
      },
      pdf: {
        label: 'PDF',
        value: ['application/pdf'],
      },
      imageTypes: {
        label: 'Hình ảnh',
        value: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
      },
      videoTypes: {
        label: 'Video',
        value: ['video/mp4', 'video/webm'],
      },
    };
    let typeList = this.type.split(',');
    this.allowedFileList = [];
    for (const fileType of typeList) {
      this.allowedFileList = this.allowedFileList.concat(
        fileTypeDict?.[fileType]
      );
    }
    this.acceptFilesInput = this.allowedFileList
      ?.map((file) => file.value)
      ?.toString();
    this.acceptFilesLabel = this.allowedFileList
      ?.map((file) => file.label)
      ?.toString();
  }

  open(modalTitle, title = '', subTitle = '', id, data = null) {
    this.modalTitle = modalTitle;
    this.title = title;
    this.subTitle = subTitle;
    this.dataId = id;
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
    this.checkPageType();

    if (this.dataId) {
      this.isCreatePage = false;
      this.showingData = data;
      this.fileUploaded = this.showingData?.fileURL ? [this.showingData] : [];
      this._loadData(this.dataId);
    } else {
      this.isCreatePage = true;
      this.filterNotInputFields();
    }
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
    if (this._returnData['FileName']) {
      this._returnData['FileName'].value = null;
    }
    if (this._returnData['Name']) {
      this._returnData['Name'].value = null;
    }
    this.resetAttrValueUpload();
  }

  close() {
    this.refresh();
    this.modalReference.close();
  }

  resetAttrValueUpload() {
    this.inputValue = '';
  }

  randomId(): string {
    const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
    return uint32.toString(16);
  }

  getFormData(fileUploaded) {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['InspectionPlanCode'] = this.dataCode;
    data['FileType'] = this.fileTypeCode;
    data['FileName'] =
      this._returnData['FileName']?.value ?? fileUploaded?.fileName ?? '';
    data['FileSize'] = fileUploaded?.fileSize?.toString() ?? '';
    data['FileURL'] =
      fileUploaded?.downloadFileURI ?? fileUploaded?.fileURL ?? '';
    return data;
  }

  checkPageType() {
    this.isCreatePage = !this.dataId;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.currentObjFields,
      this._notShowingEditorFields,
      true
    );
  }

  //#endregion
}
