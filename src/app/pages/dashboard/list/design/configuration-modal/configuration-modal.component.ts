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
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';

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
  @Input() size: string = 'xl';
  @Input() dashboardId: string = '';
  @Input() dashboardCode: string = '';

  @Input() selectedObjClass: ObjClassModel;
  @Input() selectedObjField: ObjectFieldModel;
  @Input() listObjClass: ObjClassModel[] = [];
  @Input() listObjFieldComponent: ObjectFieldModel[] = [];
  @Input() listObjField: ObjectFieldModel[] = [];

  @Output() onCreateSubmit = new EventEmitter<any>();
  @Output() onUpdateSubmit = new EventEmitter<any>();
  @Output() onSelectObjClass = new EventEmitter<any>();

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

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _modalService: NgbModal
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
  }

  handleIconPickerSelect(newIcon) {
    this.icon = newIcon;
  }

  handleSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass as ObjClassModel;
    this.publishEventToObjFieldConfig(this.selectedObjClass);
    this.onSelectObjClass.emit(this.selectedObjClass);
  }

  handleSelectedObjField($event) {
    this.selectedObjField = $event as ObjectFieldModel;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  submitData() {
    if (
      (this.listObjClass?.length > 0 && !this.selectedObjClass) ||
      (this.listObjField?.length > 0 && !this.selectedObjField)
    ) {
      this._toastrService.error('Vui lòng chọn nguồn dữ liệu !');
      return;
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
    data['dataSource'] = JSON.stringify({
      objClassId: this.selectedObjClass?.id,
      objFieldId: this.selectedObjField?.id,
    });
    data['icon'] = this.icon;
    if (this.dataId) data['id'] = this.dataId;
    return data;
  }

  resetForm() {
    this.icon = null;
    this.selectedObjField = null;
    this.selectedObjClass = null;
    this.listObjField = [];
    // this.listObjClass = [];
  }

  filterNotInputFields() {
    const isCreatePage = !this.dataId;
    this.icon = this.showingData?.icon;
    if (this.showingData?.dataSource) {
      const dataSourceJSON = JSON.parse(this.showingData?.dataSource);
      this.selectedObjClass = this.listObjClass.find(
        (objClass) => objClass.id === dataSourceJSON?.objClassId
      );
      this.selectedObjField = {
        id: dataSourceJSON?.objFieldId,
      } as ObjectFieldModel;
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

  //#endregion
}
