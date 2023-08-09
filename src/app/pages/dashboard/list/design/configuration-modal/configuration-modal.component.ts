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
import { ObjClassEvent } from '@app/shared/models/layerlist.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ComponentModelType } from '@app/shared/enums/component-type.enum';
import { PermissionService } from '@app/pages/system-management/shared/services/permission.service';
import {
  GroupPermissionModel,
  ObjClassModel,
} from '@app/shared/models/user-permission.model';
import { ComponentModel } from '@app/shared/models/component.model';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ActivatedRoute } from '@angular/router';
import { _PermissionModel } from '@app/pages/system-management/shared/models/permission.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { ObjectFieldModel } from '@app/shared/models/main.model';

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
  @Output() onCreateSubmit = new EventEmitter<any>();
  @Output() onUpdateSubmit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Input() size: string = 'xl';
  @Input() dataCode: string = '';
  @Input() currentObjFields: ObjectFieldModel[] = [];
  @Input() dashboardId: string = '';

  //#endregion

  //#region Constant

  private readonly DATA_TYPE: string = 'double,int';

  readonly LIST_COMPONENT_TYPES = [
    {
      code: ComponentModelType.Card,
      name: 'Thẻ',
    },
    {
      code: ComponentModelType.Grid,
      name: 'Bảng',
    },
    {
      code: ComponentModelType.LineChart,
      name: 'Biểu đồ đường',
    },
    {
      code: ComponentModelType.BarChart,
      name: 'Biểu đồ cột',
    },
    {
      code: ComponentModelType.PieChart,
      name: 'Biểu đồ tròn',
    },
  ];

  readonly LIST_WIDTH_TYPES = [
    {
      code: 1,
      name: 'Nhỏ',
    },
    {
      code: 2,
      name: 'Bình thường',
    },
    {
      code: 3,
      name: 'Lớn',
    },
    {
      code: 4,
      name: 'Rất lớn',
    },
  ];

  readonly LIST_HEIGHT_TYPES = [
    {
      code: 1,
      name: 'Nhỏ',
    },
    {
      code: 2,
      name: 'Bình thường',
    },
    {
      code: 3,
      name: 'Lớn',
    },
    {
      code: 4,
      name: 'Rất lớn',
    },
  ];

  readonly LIST_COLOR_TYPES = [
    'primary',
    'secondary',
    'success',
    'danger',
    'warning',
    'info',
    'light',
    'dark',
  ];

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  formGroup: FormGroup;
  get id() {
    return this.formGroup.get('id');
  }
  get code() {
    return this.formGroup.get('code');
  }
  get name() {
    return this.formGroup.get('name');
  }
  get dataSource() {
    return this.formGroup.get('dataSource');
  }
  get seq() {
    return this.formGroup.get('seq');
  }
  get type() {
    return this.formGroup.get('type');
  }
  get width() {
    return this.formGroup.get('width');
  }
  get height() {
    return this.formGroup.get('height');
  }
  get color() {
    return this.formGroup.get('color');
  }
  get icon() {
    return this.formGroup.get('icon');
  }
  get title() {
    return this.formGroup.get('title');
  }
  get formGroupControl() {
    return this.formGroup.controls;
  }

  listPermissionGroup: GroupPermissionModel[] = [];
  listPermission: _PermissionModel[] = [];
  selectedPermissionGroup: GroupPermissionModel;
  selectedPermission: _PermissionModel;
  fallbackIcon = 'fa fa-user';

  selectedObjClass: ObjClassModel;
  selectedObjField: ObjectFieldModel;
  listObjClass: ObjClassModel[] = [];
  listObjField: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  _returnData: object = {};

  _notShowingEditorFields = ['createdat', 'updatedat'];

  isShowLoading: boolean = false;
  dataId: string = '';
  showingData: FilesUploadModelV2 = new FilesUploadModelV2();

  actionType: string;
  modalReference: NgbModalRef;
  closeResult: string;
  isDisabledSubmitImport: boolean = false;

  modalTitle: string;
  subTitle: string;
  inputValue: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal,
    private _authService: AuthService,
    private _extendedDataService: ExtendedDataService,
    private _permissionService: PermissionService,
    private _pubSubService: PubSubService,
    private _reportFormService: ReportFormService,
    private _layerListService: LayerListService
  ) {
    if (!this.actionType) this.actionType = 'create';
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      id: new FormControl(null),
      code: new FormControl(null, [Validators.required]),
      name: new FormControl(null, [Validators.required]),
      dataSource: new FormControl(null, [Validators.required]),
      seq: new FormControl(null, [Validators.required]),
      type: new FormControl('', [Validators.required]),
      width: new FormControl('', [Validators.required]),
      height: new FormControl('', [Validators.required]),
      color: new FormControl('', [Validators.required]),
      icon: new FormControl('', [Validators.required]),
      title: new FormControl(null, [Validators.required]),
    });

    this._getPermissionGroup();
    this._loadPermissionByGroup(this.selectedPermissionGroup?.id);
  }

  //#endregion

  //#region Event

  handleSubmit() {
    this.submitData();
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleIconPickerSelect(newIcon) {
    this.icon.setValue(newIcon);
  }

  handleSelectPermissionGroup($event) {
    this.selectedPermissionGroup = $event.data;
    this._loadPermissionByGroup(this.selectedPermissionGroup?.id);
  }

  handleSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as ObjClassModel;
    this.publishEventToObjFieldConfig(this.selectedObjClass);
  }

  handleSelectedObjField($event) {
    this.selectedObjField = $event as ObjectFieldModel;

    // if (this.tagModels?.length > 0) {
    //   const lastTag = this.tagModels[this.tagModels.length - 1];
    //   if (lastTag.type === MathFormulaType.ObjClass) {
    //     lastTag.display = selectedRow.name;
    //     lastTag.value = selectedRow;
    //     this.onFormulaChange.emit(this.tagModels);
    //   }
    //   if (
    //     lastTag.type !== MathFormulaType.Operator &&
    //     lastTag.type !== MathFormulaType.GroupOpen
    //   )
    //     return;
    // }
    // if (selectedRow) {
    //   this.addTag(selectedRow.name, selectedRow, MathFormulaType.ObjClass);
    // }
  }

  //#endregion

  //#region Data

  private _getPermissionGroup() {
    const selectedDashboard = this._pubSubService.getDashboardById(
      this.dashboardId
    );
    this.selectedPermissionGroup = selectedDashboard?.role;
  }

  private _loadPermissionByGroup(groupId: string) {
    this._permissionService.Perm_getListByGroupPermission(groupId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPermission = result.data as _PermissionModel[];
          this.listObjClass = this.listPermission.map(
            (permission) => permission.objClass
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
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.close();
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
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.close();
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

  private _loadData(id: string, data: ComponentModel) {
    // if (!this.dataCode) {
    //   this.filterNotInputFields();
    //   return;
    // }

    // this._extendedDataService.readLevelCertification(id).subscribe(
    //   (rs) => {
    //     this.isShowLoading = false;
    //     let result = rs as ApiReturnModel;
    //     if (result.code === 0) {
    //       this.showingData = result.data;
    //       this.filterNotInputFields();
    //     } else {
    //       if (!this._authService.checkInvalidResponse(result))
    //         this._toastrService.error(result.message);
    //     }
    //   },
    //   (error) => {
    //     this.isShowLoading = false;
    //     this._toastrService.error(error.message);
    //   }
    // );

    this.id.setValue(data.id);
    this.code.setValue(data.code);
    this.name.setValue(data.name);
    this.dataSource.setValue(data.dataSource);
    this.seq.setValue(data.seq);
    this.type.setValue(data.style.type);
    this.width.setValue(data.style.width);
    this.height.setValue(data.style.height);
    this.color.setValue(data.style.color);
    this.icon.setValue(data.style.icon);
    this.title.setValue(data.style.title);

    this.selectedObjClass = this.listObjClass?.find(
      (objClass) => objClass?.id === data?.dataSource?.objClassId
    );
    this.selectedObjField = this.listObjField?.find(
      (objField) => objField?.id === data?.dataSource?.objFieldId
    );
  }

  private _getListObjectField(
    layerCode: string,
    layerSubCode: string,
    searchKey: string,
    dataType: string
  ) {
    this.isShowLoading = true;
    this._layerListService
      .getLayerFieldsByDataType(layerCode, layerSubCode, searchKey, dataType)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listObjField = result.data as ObjectFieldModel[];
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
    // let requirementData = AutoFormProcess.checkDataRequirement(
    //   this._returnData
    // );
    // if (requirementData.isValid) {
    //   let data = this.getFormData();
    //   // if (this.isCreatePage) this._create(data);
    //   // else this._update(this.dataId, data);
    // } else {
    //   let fields = requirementData.invalidFields.join(', ');
    //   this._toastrService.error(
    //     this._translateService
    //       .instant('popup-editor-error_required')
    //       .replace('{fields}', fields)
    //   );
    // }
    const component: ComponentModel = {
      id: this.id.value ?? this._reportFormService.generateGUID(),
      dashboardId: this.dashboardId,
      code: this.code.value,
      dataSource: {
        objClassId: this.selectedObjClass?.id,
        objFieldId: this.selectedObjField?.id,
      },
      name: this.name.value,
      seq: this.seq.value,
      style: {
        color: this.color.value,
        height: this.height.value,
        icon: this.icon.value,
        title: this.title.value,
        type: this.type.value,
        width: this.width.value,
      },
    };

    if (!this.dataId) {
      this._pubSubService.onInsertComponent(component);
    } else {
      this._pubSubService.onUpdateComponent(component);
    }
  }

  open(modalTitle, title = '', subTitle = '', id, data = null) {
    this.modalTitle = modalTitle;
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
      this._loadData(this.dataId, data);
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
    this.formGroup.reset();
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

  publishEventToObjFieldConfig(data: ObjClassModel) {
    this.selectedObjClass = data;
    this._getListObjectField(
      this.selectedObjClass.code,
      this.selectedObjClass.subCode,
      '',
      this.DATA_TYPE
    );
    this._objFieldConfigComponent?.refreshSearchBox();
  }

  //#endregion
}
