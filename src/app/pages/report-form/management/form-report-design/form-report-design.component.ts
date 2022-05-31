import { Component, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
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
import { Subscription } from 'rxjs';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateInputComponent } from '../../reused/create-input/create-input.component';
import { ReportFormService } from '../../shared/services/report-form.service';
import { ReportManagementService } from '../../shared/services/report-management.service';

@Component({
  selector: 'app-form-report-design',
  templateUrl: './form-report-design.component.html',
  styleUrls: ['./form-report-design.component.scss']
})
export class FormReportDesignComponent implements OnInit {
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
  reportTemplate;
  listDataType;
  listComponentUI;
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
    public translate: TranslateService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  ngOnInit(): void {
    this.showingData = {};
    this.checkPageType();
    this.loadData();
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

  loadData() {
    this.reportManagementService.getReportTemplate(this.dataId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.reportTemplate = result.data;

        this.reportFormService.getReportForm(result.data.code).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data.map(element => {
              const newElement = { ...element };
              const extra = JSON.parse(element.extra);
              newElement.componentUI = element.componentUI.code;
              newElement.dataType = element.dataType.name;
              newElement.maxValue = element.maxSize;
              newElement.minValue = element.minSize;
              newElement.fieldSize = extra.fieldSize;
              return newElement;
            });
            this.filterNotInputFields();
            result.data.forEach(element => {
              const extra = JSON.parse(element.extra);
              this._returnData[element.code].componentUI = this._returnData[element.code].componentUi;
              this._returnData[element.code].dataType = element.dataType.name;
              this._returnData[element.code].required = element.required;
              this._returnData[element.code].maxSize = this.convertToNumber(element.maxValue);
              this._returnData[element.code].minSize = this.convertToNumber(element.minValue);
              this._returnData[element.code].seqNum = this.convertToNumber(element.seqNum);
              this._returnData[element.code].note = extra.note;
              this._returnData[element.code].fieldSize = extra.fieldSize;
              this._returnData[element.code].dataSourceApi = extra.dataSourceApi;
              this._returnData[element.code].dataSourceCode = extra.dataSourceCode;
              this._returnData[element.code].dataSourceCodeL1 = extra.dataSourceCodeL1;
              this._returnData[element.code].dataSourceApiL1 = extra.dataSourceApiL1;
              this._returnData[element.code].dataSourceCustom = extra.dataSourceCustom;
              this._returnData[element.code].apiUrl = extra.dataSourceApi;
            });
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          this.isShowLoading = false;
          this.toast.error(error.message);
        })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });

    this.reportManagementService.getTypeByObjClass('ESRDataType').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDataType = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });

    this.reportManagementService.getTypeByObjClass('ESRComponentUI').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listComponentUI = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/management`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields, true);
  }

  onFormChange($event) {
    this._returnData = $event;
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
    const listField = [];

    this.currentObjFields = this.currentObjFields.sort((a, b) => a.seqNum - b.seqNum);
    for (let index = 0; index < this.currentObjFields.length; index++) {
      this.currentObjFields[index].seqNum = index;
      this.currentObjFields[index].seqNumber = index.toString();

      this._returnData[this.currentObjFields[index].code].seqNum = this.currentObjFields[index].seqNum;
      this._returnData[this.currentObjFields[index].code].seqNumber = this.currentObjFields[index].seqNumber;
    }

    for (const [key, value] of Object.entries(this._returnData)) {
      const newValue = {
        code: key,
        name: value?.name,

        extra: JSON.stringify({
          dataSourceType: value.dataSourceType,
          dataSourceCode: value.dataSourceCode,
          dataSourceApi: value.apiURL,
          dataSourceApiL1: value.dataSourceApiL1,
          dataSourceCodeL1: value.dataSourceCodeL1,
          dataSourceCustom: value.dataSourceCustom,
          fieldSize: value.fieldSize,
          note: value.note
        }),

        seqNum: value.seqNum?.toString(),
        required: value.required?.toString(),
        maxSize: value.maxValue ? value.maxValue?.toString() : value.maxSize?.toString(),
        minSize: value.minValue ? value.minValue?.toString() : value.minSize?.toString(),
        maxValue: value.maxValue ? value.maxValue?.toString() : value.maxSize?.toString(),
        minValue: value.minValue ? value.minValue?.toString() : value.minSize?.toString(),
        componentUI: this.listComponentUI.find(element => element.code?.toLowerCase() === value.componentUI?.toLowerCase()),
        dataType: this.listDataType.find(element => element.code?.toLowerCase() === value.dataType?.toLowerCase()),
        validateRegex: value.validateRegex,
      };

      listField.push(newValue);
    }

    const data = {
      ReportTemplate: this.reportTemplate,
      ESRReportDesigns: listField
    }

    this.update(data);

    // let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    // if (requirementData.isValid) {
    //   let data = this.getFormData();      
    //   if (this.isCreatePage) this.create(data);
    //   else this.update(this.dataId, data);
    // } else {
    //   let fields = requirementData.invalidFields.join(", ");
    //   this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    // }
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

  update(data) {
    this.reportFormService.updateReportForm(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  handleControlDragStart(event) {
    this.draggingElementControl = event.target.cloneNode(true);
  }

  handleControlDragEnd(event) {
    // const container = document.querySelector('.container:not(.controls)');
    // if (!container?.children?.length) return;

    // const autoFormComponent = container.children.item(0);
    // const formDesignContainer = autoFormComponent.children.namedItem('formDesignContainer');

    // this.elementIndex = Array.prototype.findIndex.call(formDesignContainer.children, component => component === this.draggingElementControl);

    // formDesignContainer.removeChild(this.draggingElementControl);

    // this.draggingElementControl = undefined;
  }

  handleContainerDragOver(event) {
    event.preventDefault();

    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);
    const formDesignContainer = autoFormComponent.children.namedItem('formDesignContainer');
    const afterElement = this.getDragAfterElement(formDesignContainer, event.clientY);
    if (!this.draggingElementControl) return;

    if (!afterElement) {
      formDesignContainer.appendChild(this.draggingElementControl);
    } else {
      formDesignContainer.insertBefore(this.draggingElementControl, afterElement);
    }
  }

  handleContainerDragEnd(event) {
  }

  onMoveField(event) {
    // event.preventDefault();
    // // const container = document.querySelector('.container:not(.controls)');
    // const container = event.currentTarget;
    // const children = container.children;
    // if (!children?.length) return;

    // // const autoFormComponent = container.children.item(0);
    // // const formDesignContainer = autoFormComponent.children.namedItem('formDesignContainer');
    // const afterElement = this.getDragAfterElement(container, event.clientY);
    // const draggable = container.querySelector('.dragging');
    // if (!draggable) return;

    // const draggableIndex = [...children].findIndex(child => child === draggable);
    // const afterElementIndex = [...children].findIndex(child => child === afterElement);

    // if (!afterElement) {
    //   // container.appendChild(draggable);
    // } else {
    //   console.log(draggableIndex, afterElementIndex);

    //   container.insertBefore(draggable, afterElement);
    // }


    event.preventDefault();

    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);
    const formDesignContainer = autoFormComponent.children.namedItem('formDesignContainer');
    const afterElement = this.getDragAfterElement(formDesignContainer, event.clientY);
    const draggable = container.querySelector('.dragging');
    if (!draggable) return;

    if (!afterElement) {
      formDesignContainer.appendChild(draggable);
    } else {
      formDesignContainer.insertBefore(draggable, afterElement);
    }
  }

  onDragEndField(event) {
    const target = event.event.currentTarget;
    const newOrdinal = [...target.parentElement.children].findIndex(element => element === target);
    const item = event.index;

    const index = this.currentObjFields.findIndex(element => element.code === item.key);
    const currentField = this.currentObjFields[index];
    currentField.seqNum = newOrdinal;

    this.currentObjFields = this.currentObjFields.sort((a, b) => a.seqNum - b.seqNum);
    let delta = 1;
    for (let index = 0; index < this.currentObjFields.length; index++) {
      const element = this.currentObjFields[index];
      if (element.code === currentField.code) {
        this._returnData[element.code].seqNum = newOrdinal;
        delta = 0;
        continue;
      }
      element.seqNum = index >= newOrdinal ? index + delta : index;
      this._returnData[element.code].seqNum = element.seqNum;
    }

    // this.filterNotInputFields();
  }

  handleFormDrop(event) {
    if (!this.draggingElementControl) return;

    const container = document.querySelector('.container:not(.controls)');
    if (!container?.children?.length) return;

    const autoFormComponent = container.children.item(0);
    const formDesignContainer = autoFormComponent.children.namedItem('formDesignContainer');

    this.elementIndex = Array.prototype.findIndex.call(formDesignContainer.children, component => component === this.draggingElementControl);

    if (this.elementIndex < 0) return;

    // formDesignContainer.removeChild(this.draggingElementControl);
    this.draggingElementControl?.remove();

    this.draggingElementControl = undefined;

    if (this.dataTypes) {
      this.selectedDataType = { ...this.dataTypes };
      this._actionModal.open(null, null, this.selectedDataType.code, "create", "", this.elementIndex);

      this.dataTypes = undefined;
    }
  }

  handleActionClick(event) {
  }

  getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('div.draggable:not(.dragging)')];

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
      if (data) {
        this._actionModal.open(data, null, "update", null, event, this.convertToNumber(editField.seqNum));
      } else {
        const extra = JSON.parse(editField.extra);
        const renderData = {
          inputDataType: editField.dataType,
          inputMinSize: this.convertToNumber(editField.minSize),
          inputMaxSize: this.convertToNumber(editField.maxSize),
          inputMinValue: this.convertToNumber(editField.minValue),
          inputMaxValue: this.convertToNumber(editField.maxValue),
          inputValidateRegex: editField.validateRegex,
          inputRequired: editField.required,
          inputNote: extra.note,
          inputComponentUI: editField.componentUI,
          inputNameOnFile: editField.name,
          inputDataSourceType: extra.dataSourceType,
          inputDataSourceApi: editField.apiURL,
          inputDataSourceCode: extra.dataSourceCode,
          inputDataSourceApiL1: extra.dataSourceApiL1,
          inputDataSourceCodeL1: extra.dataSourceCodeL1,
          inputDataSourceCustom: extra.dataSourceCustom.map(element => ({ displayValue: element.name })),
        };
        if (editField.componentUI === 'Combobox(SingleChoice)') {
          renderData.inputDataType = 'single-combobox';
        }
        if (editField.componentUI === 'Combobox(MultiChoice)') {
          renderData.inputDataType = 'multi-combobox';
        }
        this._actionModal.open(renderData, null, "update", null, event, this.convertToNumber(editField.seqNum));
      }
    }
  }

  onActionSuccess(event) {
    const data = event.data;
    const actionType = event.actionType;
    const isExist = this.currentObjFields.some(element => element.name === data.inputNameOnFile);
    if (isExist && actionType === "create") {
      this.toast.error("Tên trường dữ liệu đã tồn tại");
      return;
    }

    const field: ReportFormFieldsModel = new ReportFormFieldsModel;
    // field.code = event.inputCode;
    field.code = data.idField || this.generateGUID();
    field.name = data.inputNameOnFile;
    field.dataType = data.inputDataType;
    field.type = data.inputDataType;
    field.seqNum = data.inputSeqNum;
    field.seqNumber = data.inputSeqNum;
    field.required = data.inputRequired;
    field.validateRegex = data.inputValidateRegex;
    field.regex = data.inputValidateRegex;
    field.componentUI = data.inputComponentUI;
    field.componentUi = data.inputComponentUI;

    field.maxSize = this.convertToNumber(data.inputMaxSize);
    field.maxValue = data.inputMaxValue || undefined;
    field.minSize = this.convertToNumber(data.inputMinSize);
    field.minValue = data.inputMinValue || undefined;

    data.inputMaxSize = this.convertToNumber(data.inputMaxSize);
    data.inputMaxValue = data.inputMaxValue || undefined;
    data.inputMinSize = this.convertToNumber(data.inputMinSize);
    data.inputMinValue = data.inputMinValue || undefined;

    field.dataSourceType = data.inputDataSourceType;
    field.dataSourceCode = data.inputDataSourceCode;

    field.dataSourceApiL1 = data.inputDataSourceApiL1;
    field.dataSourceCodeL1 = data.inputDataSourceCodeL1;
    field.dataSourceCustom = this.convertToDynamicDataSource(data.inputDataSourceCustom);

    field.apiURL = data.inputDataSourceApi;
    field.apiUrl = data.inputDataSourceApi;
    field.inputField = data;
    field.note = data.inputNote;
    if (field.apiURL) this.loadEntData(field.apiURL);

    if (data.idField) {
      this.isCreatePage = false;
      const index = this.currentObjFields.findIndex(element => element.code === data.idField);
      field.fieldSize = this.currentObjFields[index].fieldSize;
      this.currentObjFields[index] = field;
    } else {
      this.isCreatePage = true;
      field.fieldSize = this.fieldDefaultSize;

      this.currentObjFields.push(field);
    }

    this.currentObjFields = this.currentObjFields.sort((a, b) => a.seqNum - b.seqNum);
    let delta = 1;
    for (let index = 0; index < this.currentObjFields.length; index++) {
      if (this.currentObjFields[index].code === field.code) {
        delta = 0;
        continue;
      }
      if (index === field.seqNum) delta = 1;
      this.currentObjFields[index].seqNum = index >= field.seqNum ? index + delta : index;
      this.currentObjFields[index].seqNumber = this.currentObjFields[index].seqNum.toString();

      this._returnData[this.currentObjFields[index].code].seqNum = this.currentObjFields[index].seqNum;
      this._returnData[this.currentObjFields[index].code].seqNumber = this.currentObjFields[index].seqNumber;
    }

    this._returnData[field.code] = field;
    // this.filterNotInputFields();
  }

  onDeleteField(data) {
    this._confirmModal.open(data);
  }

  onSubmitDelete(data) {
    this.currentObjFields = this.currentObjFields.filter(element => element.code !== data);
    this._confirmModal.close();

    delete (this._returnData[data]);
    // this.filterNotInputFields();
  }

  onResizeField(data) {
    const key = data.data.key;
    const step = data.step;
    const fieldSize = this._returnData[key].fieldSize;

    if (fieldSize <= this.fieldMinSize && step < 0) return;
    if (fieldSize >= this.fieldMaxSize && step > 0) return;

    this._returnData[key].fieldSize += step;

    // const index = this.currentObjFields.findIndex(element => element.code === key);
    // this.currentObjFields[index].fieldSize += step;
  }

  generateGUID() {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (S4() + S4() + "-" + S4() + "-4" + S4().substr(0, 3) + "-" + S4() + "-" + S4() + S4() + S4()).toLowerCase();
  }

  convertToNumber(value) {
    return (typeof value === 'number' && !isNaN(value)) ? value : (typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : undefined);
  }

  convertToDynamicDataSource(dataSourceCustom) {
    const dynamicDataSource = dataSourceCustom.map(element => ({
      code: element.displayValue,
      name: element.displayValue
    }))
    return dynamicDataSource;
  }
}
