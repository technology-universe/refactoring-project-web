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
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { CreateFileUploadModalComponent } from './create-file-upload-modal/create-file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import '../../../../../core/extensions/string-extension';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'file-upload-full-modal',
  templateUrl: './file-upload-full-modal.component.html',
  styleUrls: ['./file-upload-full-modal.component.scss'],
})
export class FileUploadFullModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('deleteModalMain') _deleteMainModal: ConfirmModalComponent;
  @ViewChild('deleteModalTemp') _deleteTempModal: ConfirmModalComponent;
  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @ViewChild(CreateFileUploadModalComponent)
  _uploadFileModal: CreateFileUploadModalComponent;
  @Output() onSubmit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Input() size: string = 'lg';
  @Input() fileType: string = '';
  @Input() fileTypeCode: string = '';
  @Input() type: string = '';
  @Input() fileData: FilesUploadModel[] = [];
  @Input() multiple: boolean = true;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  modalReference: NgbModalRef;
  closeResult: string;
  fileUploadModel: FilesUploadModel;

  modalTitle: string;
  title: string;
  subTitle: string;

  // delete modal
  deleteTitle: string;
  deleteSubTitle: string;
  modalType: string;

  isShowLoading: boolean = false;
  dataCode: string = '';
  dataId: string = '';
  showingData: FilesUploadModel[] = [];
  currentObjFields: LayerFieldsModel[] = [];
  listObjFields: LayerFieldsModel[] = [];
  hiddenObjFields = [
    'Id',
    'FileSize',
    'FileType',
    'FileURL',
    'CreatedAt',
    'UpdatedAt',
  ];

  //#endregion

  //#region Constructor

  constructor(
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private modalService: NgbModal,
    private _inspectionPlanDocService: PlanService,
    private _authService: AuthService,
    private _layerListService: LayerListService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleOpenDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  handleOpenUploadModal() {
    this.fileUploadModel = null;
    const modalTitle = 'Tạo mới tập tin';
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(modalTitle, title, subTitle, '');
  }

  handleCreateUploadFile($event) {
    const data = $event;

    if (data) {
      this.showingData.push(data);
      this.onSubmit.emit(this.showingData);
      return;
    }

    this._loadData();
    this.onSubmit.emit();
  }

  handleUpdateUploadFile($event) {
    const data = $event;

    if (data) {
      this.showingData = this.showingData.map((element) => {
        if (element['tempId'] === data.tempId) {
          return data;
        }
        return element;
      });
      this.onSubmit.emit(this.showingData);
      return;
    }

    this._loadData();
    this.onSubmit.emit();
  }

  handleOpenUpdateFileModal(item) {
    this.fileUploadModel = item;
    const modalTitle = 'Chỉnh sửa tập tin';
    const title = '';
    const subTitle = '';
    this._uploadFileModal.open(
      modalTitle,
      title,
      subTitle,
      this.fileUploadModel?.id ?? this.fileUploadModel['tempId'],
      this.dataCode ? null : item
    );
  }

  handleDeleteFile(item) {
    const tempId = item.tempId;
    if (tempId) {
      this.deleteTitle = 'global_delete_title';
      this.deleteSubTitle = 'global_delete_subtitle';
      this.modalType = 'delete';
      this._deleteTempModal.open(tempId);
      return;
    }

    const id = item.id;
    if (!id) return;

    this.deleteTitle = 'global_delete_title';
    this.deleteSubTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteMainModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._delete(id);
  }

  handleSubmitDeleteTemp($event) {
    const tempId = $event;
    if (!tempId) return;

    this.showingData = this.showingData.filter(
      (element) => element['tempId'] !== tempId
    );
    this._deleteTempModal.close();
    this.onSubmit.emit(this.showingData);
  }

  //#endregion

  //#region Data

  private _loadObjFieldsData() {
    this._layerListService.getLayerFields('InspectionPlanDoc', '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.listObjFields = result.data;
          this.currentObjFields = this.listObjFields.filter(
            (element) => !this.hiddenObjFields.includes(element.code)
          );

          if (this.fileData?.length > 0 && !this.dataCode) {
            this.showingData = [...this.fileData];
            return;
          }

          this._loadData();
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

  private _loadData() {
    if (this.dataCode != null || this.dataCode != undefined )
    {
      this._inspectionPlanDocService
      .getDocByInspectionPlanCode(this.dataCode, this.fileTypeCode)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.showingData = result.data;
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
    
  }

  private _delete(id: string) {
    this._inspectionPlanDocService.deleteInspectionPlanDoc(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteMainModal.close();
          this._loadData();
          this.onSubmit.emit();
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

  //#region Method

  open(modalTitle, title = '', subTitle = '', code) {
    this.modalTitle = modalTitle;
    this.title = title;
    this.subTitle = subTitle;
    this.dataCode = code;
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
    this._loadObjFieldsData();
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

  handleClose() {
    this.modalReference.close();
  }

  //#endregion
}
