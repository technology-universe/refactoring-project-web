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
import { ExtendedDataService } from '../../../shared/services/extended-data.service';

@Component({
  selector: 'create-level-certification-product-modal',
  templateUrl: './create-level-certification-product-modal.component.html',
  styleUrls: ['./create-level-certification-product-modal.component.scss'],
})
export class CreateLevelCertificationProductModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @Output() onCreateSubmit = new EventEmitter<any>();
  @Output() onUpdateSubmit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Input() size: string = 'md';
  @Input() dataCode: string = '';
  @Input() currentObjFields: LayerFieldsModel[] = [];

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  isCreatePage: boolean = true;
  _returnData: object = {};
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  _notShowingEditorFields = ['createdat', 'updatedat'];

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
  inputValue: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _toastService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal,
    private _authService: AuthService,
    private _extendedDataService: ExtendedDataService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmit() {
    this.submitData();
    this.close();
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

    this._extendedDataService.createLevelCertification(data).subscribe(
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

    this._extendedDataService.updateLevelCertification(id, data).subscribe(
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
      this.filterNotInputFields();
      return;
    }

    this._extendedDataService.readLevelCertification(id).subscribe(
      (rs) => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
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

  submitData() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = this.getFormData();
      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  open(modalTitle, title = '', subTitle = '', id, data = null) {
    this.modalTitle = modalTitle;
    this.title = title;
    this.subTitle = subTitle;
    this.dataId = id;
    this.modalReference = this._modalService.open(this.modalLicense, {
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
    this.checkPageType();

    if (this.dataId) {
      this.isCreatePage = false;
      this.showingData = data;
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

  close() {
    this.modalReference.close();
  }

  randomId(): string {
    const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
    return uint32.toString(16);
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['ProductCode'] = this.dataCode;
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
