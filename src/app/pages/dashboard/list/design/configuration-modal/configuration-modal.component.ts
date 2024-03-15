import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjClassEvent } from '@app/shared/models/layerlist.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ObjClassModel } from '@app/shared/models/user-permission.model';
import { ComponentModel } from '@app/shared/models/component.model';
import { _PermissionModel } from '@app/pages/system-management/shared/models/permission.model';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';

@Component({
  selector: 'configuration-modal',
  templateUrl: './configuration-modal.component.html',
  styleUrls: ['./configuration-modal.component.scss'],
})
export class ConfigurationModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;
  @ViewChild(ObjFieldConfigComponent)
  _objFieldConfigComponent: ObjFieldConfigComponent;
  @Input() size: string = ModalSize.XL;
  @Input() dashboardId: string = '';
  @Input() dashboardCode: string = '';

  @Input() selectedObjClass: ObjClassModel;
  @Input() selectedObjField: ObjectFieldModel;
  @Input() selectedObjFields: ObjectFieldModel[];
  @Input() listObjClass: ObjClassModel[] = [];
  @Input() listObjFieldComponent: ObjectFieldModel[] = [];
  @Input() listObjField: ObjectFieldModel[] = [];

  @Output() onCreateSubmit = new EventEmitter<any>();
  @Output() onUpdateSubmit = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] = [
    ...PopupConfig.notShowingEditorFields,
    'icon',
    'datasource',
    'dashboard',
  ];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  fallbackIcon = 'fa fa-user';

  icon: any;
  componentType: string = '';

  _returnData: object = {};

  isShowLoading: boolean = false;
  dataId: string = '';
  showingData: ComponentModel;

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;

  modalTitle: string;
  subTitle: string;
  inputValue: string = '';

  selectedObjClassId: string;
  selectedObjFieldId: string;
  listSelectedObjFieldCode: string[];

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _modalService: NgbModal,
    private _cdRef: ChangeDetectorRef,
    private _layerListService: LayerListService,
    private _dynamicService: DynamicService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmit($event) {
    this.submitData();
  }

  handleClose($event) {
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;
    this.componentType = this._returnData?.['Type']?.value;
  }

  handleIconPickerSelect(newIcon) {
    this.icon = newIcon;
  }

  handleSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as ObjClassModel;
    this.publishEventToObjFieldConfig(this.selectedObjClass);
    this._cdRef.detectChanges();

    if (!this.selectedObjClass?.code) {
      this.listObjField = [];
      return;
    }

    this._getListObjectField(
      this.selectedObjClass.code,
      this.selectedObjClass?.subCode ?? '',
      this.selectedObjClass.type,
      ''
    );
  }

  handleSelectedObjField($event) {
    this.selectedObjField = $event as ObjectFieldModel;
  }

  handleSelectedObjFields($event) {
    this.selectedObjFields = $event as ObjectFieldModel[];
  }

  //#endregion

  //#region Data

  private _getListObjectField(
    layerCode: string,
    layerSubCode: string,
    objClassType: ModelType,
    searchKey: string
  ) {
    const api =
      objClassType === ModelType.Dynamic
        ? this._dynamicService.getListViewObjectField(
            'seqNum',
            'asc',
            layerCode,
            'true'
          )
        : this._layerListService.getLayerFieldsWithSearch(
            layerCode,
            layerSubCode,
            searchKey
          );
    api.subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data as ObjectFieldModel[];
          this.listObjField = this.listObjField?.filter((objField) =>
            [
              'string',
              'int',
              'float',
              'double',
              'decimal',
              'DateTime',
              'Date',
              'Time',
            ].includes(objField?.dataType)
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method

  submitData() {
    if (this.componentType === ComponentModelType.Grid) {
      if (
        (this.listObjClass?.length > 0 && !this.selectedObjClass) ||
        (this.listObjField?.length > 0 && !this.selectedObjFields?.length) ||
        (this.listObjField?.length > 0 &&
          this.selectedObjFields?.length > 0 &&
          !this.isObjFieldInObjClass(this.selectedObjFields, this.listObjField))
      ) {
        this._toastrService.error('Vui lòng chọn nguồn dữ liệu !');
        return;
      }
    } else {
      if (
        (this.listObjClass?.length > 0 && !this.selectedObjClass) ||
        (this.listObjField?.length > 0 && !this.selectedObjField) ||
        (this.listObjField?.length > 0 &&
          this.selectedObjField &&
          !this.isObjFieldInObjClass(
            [this.selectedObjField],
            this.listObjField
          ))
      ) {
        this._toastrService.error('Vui lòng chọn nguồn dữ liệu !');
        return;
      }
    }

    const requirementData = this.checkDataRequirement();
    if (requirementData.isValid) {
      const data = this.getFormData();

      if (!this.dataId) {
        this.onCreateSubmit.emit(data);
      } else {
        this.onUpdateSubmit.emit(data);
      }
    } else {
      const fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  open(modalTitle, title = '', subTitle = '', id, data = null) {
    this.modalTitle = modalTitle;
    this.subTitle = subTitle;
    this.dataId = id;
    this.showingData = data;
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

    this.resetForm();
    this.filterNotInputFields();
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
    this.resetForm();
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['Color'] = this._returnData?.['Color']?.object ?? data['Color'];
    data['Type'] = this._returnData?.['Type']?.object ?? data['Type'];
    data['Height'] = this._returnData?.['Height']?.object ?? data['Height'];
    data['Width'] = this._returnData?.['Width']?.object ?? data['Width'];

    data['dashboard'] = {
      id: this.dashboardId,
      code: this.dashboardCode,
    };

    const dataSource = {
      objClassId: this.selectedObjClass?.id,
      objClassCode: this.selectedObjClass?.code,
      objClassSubCode: this.selectedObjClass?.subCode,
      objClassType: this.selectedObjClass?.type,
      apiURL: this.selectedObjField?.apiURL,
    };

    if (this.componentType === ComponentModelType.Grid) {
      dataSource['listObjFieldCode'] = this.selectedObjFields?.map(
        (objField) => objField.code
      );
    } else {
      dataSource['objFieldId'] = this.selectedObjField?.id;
      dataSource['objFieldCode'] = this.selectedObjField?.code;
    }

    data['dataSource'] = JSON.stringify(dataSource);
    data['icon'] = this.icon;
    if (this.dataId) data['id'] = this.dataId;
    return data;
  }

  resetForm() {
    this.icon = null;
    this.componentType = null;
    this.selectedObjField = null;
    this.selectedObjFields = null;
    this.selectedObjFieldId = null;
    this.selectedObjClass = null;
    this.selectedObjClassId = null;
    this.listObjField = [];
    // this.listObjClass = [];
    this.listSelectedObjFieldCode = [];
  }

  filterNotInputFields() {
    const isCreatePage = !this.dataId;
    this.icon = this.showingData?.icon;
    this.componentType = this.showingData?.type?.code;
    if (this.showingData?.dataSource) {
      const dataSourceJSON = JSON.parse(this.showingData?.dataSource);
      this.selectedObjClassId = dataSourceJSON.objClassId;
      this.selectedObjFieldId = dataSourceJSON.objFieldId;
      this.listSelectedObjFieldCode = dataSourceJSON.listObjFieldCode;
    }

    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      isCreatePage,
      this.listObjFieldComponent,
      this._notShowingEditorFields,
      true
    );
  }

  publishEventToObjFieldConfig(data: ObjClassModel) {
    this.selectedObjClass = data;
    if (!this.selectedObjClass) return;
    this._objFieldConfigComponent?.refreshSearchBox();
  }

  checkDataRequirement() {
    const result = AutoFormProcess.checkDataRequirement(this._returnData);
    return result;
  }

  isObjFieldInObjClass(
    selectedObjFields: ObjectFieldModel[],
    listObjField: ObjectFieldModel[]
  ) {
    const result = listObjField?.some((objField) =>
      selectedObjFields?.some(
        (selectedObjField) => selectedObjField?.id === objField?.id
      )
    );
    return result;
  }

  //#endregion
}
