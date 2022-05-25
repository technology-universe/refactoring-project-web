import { Component, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';
import { Subscription } from 'rxjs';
import { LocalStorageKey } from '@app/core/constant/AnyConstant';
import { AutoFormComponent } from '@app/reused/auto-form/auto-form.component';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { AgriIndFacilityModel } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { CreateInputComponent } from './create-input/create-input.component';
import { EFormDataTypeModel, ProcStepEFormDetailModel } from '@app/pages/report-form/shared/models/e-form.model';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('container') container: ViewContainerRef;
  @ViewChild(CreateInputComponent) _actionModal: CreateInputComponent;
  @Input() idForm: string;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  isEditCoord: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  //delete
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "report_form-delete_title";
  subTitle: string = "report_form-delete_subtitle";
  modalType: string = "delete";

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFieldsAgriIndFacility;

  dataId: string = "";
  showingData;
  currentObjFields: ReportFormFieldsModel[] = [];
  entsData: BaseEntModel[] = [];
  extendedCode: string = "";
  mapShape: ShapeModel = new ShapeModel;

  dataTypes;
  selectedDataType;
  elementIndex: number;
  draggingElementControl;
  fieldDefaultSize = 12;
  fieldMinSize = 3;
  fieldMaxSize = 12;

  private _subscription: Subscription;

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fieldsService: FieldsService,
    private pubSubService: PubSubService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  ngOnInit(): void {
    this.checkPageType();
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/update/" + this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/create", "");
    }
    this.loadObjFieldsData();
  }

  loadObjFieldsData() {
  }

  loadData(layerCode: string, id: string) {
    // this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
    //   this.isShowLoading = false;
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.showingData = result.data;
    //     this.mapShape = this.showingData.shape;
    //     this.filterNotInputFields();
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.isShowLoading = false;
    //   this.toast.error(error.message);
    // })

  }

  back() {
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields, true);
  }

  onFormChange($event) {
    this._returnData = $event;
    console.log(this._returnData);

  }

  onClickGeoPoint() {
    this.isEditCoord = true;
  }

  onGetCoord(event) {
    this.showingData = event;
    this._returnData["Shape"].value = event.shape;
    this.isEditCoord = false;
  }
  //#endregion

  //#region submit data
  loadEntData(apiUrl: string) {
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entsData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getEntData(code: string) {
    let entData = new BaseEntModel;
    for (let ent of this.entsData) {
      if (ent.code === code) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);

    if (this.mapShape &&
      this.mapShape.coordinates &&
      this.mapShape.coordinates[0] === data["Shape"].coordinates[0] &&
      this.mapShape.coordinates[1] === data["Shape"].coordinates[1]) {
      delete data["Shape"]
    } else {
      data["District"] = this.showingData.district;
      data["Ward"] = this.showingData.ward;
    }

    return data;
  }

  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = this.getFormData();
      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data) {
    // this.extendedDataService.createData(this.extendedCode, data).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.toast.success(this.translate.instant("global_create_success"));
    //     this.back();
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }

  update(id: string, data) {
    // this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.toast.success(this.translate.instant("global_update_success"));
    //     this.back();
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
  }
  //#endregion

  handleControlDragStart(event) {
    this.draggingElementControl = event.target.cloneNode(true);
  }

  handleControlDragEnd(event) {
    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);

    this.elementIndex = Array.prototype.findIndex.call(autoFormComponent.children, component => component === this.draggingElementControl);

    autoFormComponent.removeChild(this.draggingElementControl);

    this.draggingElementControl = undefined;
  }

  handleContainerDragOver(event) {
    event.preventDefault();

    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);
    const afterElement = this.getDragAfterElement(container, event.clientY);
    if (!this.draggingElementControl) return;

    if (!afterElement) {
      autoFormComponent.appendChild(this.draggingElementControl);
    } else {
      autoFormComponent.insertBefore(this.draggingElementControl, afterElement);
    }
  }

  handleContainerDragEnd(event) {
    console.log('handleDragEnd', event.target);
    event.preventDefault();
  }

  handleFormDragOver(event) {
    event.preventDefault();
    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);
    const afterElement = this.getDragAfterElement(container, event.clientY);
    const draggable = document.querySelector('.container:not(.controls) .dragging');
    if (!draggable) return;

    if (!afterElement) {
      autoFormComponent.appendChild(draggable);
    } else {
      autoFormComponent.insertBefore(draggable, afterElement);
    }
  }

  handleFormDrop(event) {
    if (this.dataTypes) {
      this.selectedDataType = { ...this.dataTypes };
      this._actionModal.open(null, null, "create");

      this.dataTypes = undefined;
    }
  }

  handleActionClick(event) {
    console.log('handleActionClick', event.target);
  }

  getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.draggable:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  onSelectControl(event) {
    this.dataTypes = event;
  }

  onCustomField(event) {
    if (event) {
      const editField = this.currentObjFields.find(element => element.code === event);
      const data = (editField as ReportFormFieldsModel).inputField;
      this.selectedDataType = { name: editField.name, code: editField.dataType };
      this._actionModal.open(data, null, "update", event);
    }
  }

  onActionSuccess(event) {
    const isExist = this.currentObjFields.some(element => element.name === event.inputNameOnFile);
    if (isExist) {
      this.toast.error("Tên trường dữ liệu đã tồn tại");
      return;
    }

    const field: ReportFormFieldsModel = new ReportFormFieldsModel;
    // field.code = event.inputCode;
    field.code = event.idField || this.generateGUID();
    field.name = event.inputNameOnFile;
    field.dataType = event.inputDataType;
    field.seqNum = Number(this.elementIndex);
    field.required = Number(event.inputRequired);
    field.validateRegex = event.inputValidateRegex;
    field.componentUI = event.inputComponentUI;
    field.maxSize = Number(event.inputMaxSize);
    field.maxValue = event.inputMaxValue;
    field.minSize = Number(event.inputMinSize);
    field.minValue = event.inputMinValue;
    field.dataSourceType = event.inputDataSourceType;
    field.apiURL = event.inputDataSourceApi;
    field.inputField = event;
    if (field.apiURL) this.loadEntData(field.apiURL);

    if (event.idField) {
      this.isCreatePage = false;
      const index = this.currentObjFields.findIndex(element => element.code === event.idField);
      field.fieldSize = this.currentObjFields[index].fieldSize;
      this.currentObjFields[index] = field;
    } else {
      this.isCreatePage = true;
      field.fieldSize = this.fieldDefaultSize;
      this.currentObjFields.push(field);
      for (let index = 0; index < this.currentObjFields.length; index++) {
        const element = this.currentObjFields[index];
        if (element.seqNum >= field.seqNum) element.seqNum++;
      }
    }
    this.filterNotInputFields();
  }

  onDeleteField(data) {
    this._confirmModal.open(data);
  }

  onSubmitDelete(data) {
    this.currentObjFields = this.currentObjFields.filter(element => element.code !== data);
    this._confirmModal.close();
    this.filterNotInputFields();
  }

  onResizeField(data) {
    const key = data.data.key;
    const step = data.step;
    const fieldSize = this._returnData[key].fieldSize;

    if (fieldSize <= this.fieldMinSize && step < 0) return;
    if (fieldSize >= this.fieldMaxSize && step > 0) return;

    this._returnData[key].fieldSize += step;

    const index = this.currentObjFields.findIndex(element => element.code === key);
    this.currentObjFields[index].fieldSize += step;
  }

  generateGUID() {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (S4() + S4() + "-" + S4() + "-4" + S4().substr(0, 3) + "-" + S4() + "-" + S4() + S4() + S4()).toLowerCase();
  }
}
