import { Component, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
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
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  //delete
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "report_form-delete_title";
  subTitle: string = "report_form-delete_subtitle";
  modalType: string = "delete";

  _notShowingEditorFields: string[] = PopupConfig.notShowingFields;

  dataId: string = "";
  showingData;
  reportTemplate;
  listDataType;
  listComponentUI;
  currentObjFields: ReportFormFieldsModel[] = [];
  entsData: BaseEntModel[] = [];

  dataTypes;
  selectedDataType;
  elementIndex: number;
  draggingElementControl;
  fieldDefaultSize = 12;
  fieldMinSize = 3;
  fieldMaxSize = 12;
  dataSourceStore = [];

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  //#region Load Form & Data

  ngOnInit(): void {
    this.showingData = {};
    this.checkPageType();
    this.loadData();
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
  }

  loadData() {
    this.loadDataType();
    this.loadComponentUI();
    this.loadReportTemplate();
  }

  loadReportTemplate() {
    this.reportManagementService.getReportTemplate(this.dataId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.reportTemplate = result.data;
        this.loadReportForm(result.data.code);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadReportForm(templateCode) {
    this.reportFormService.getReportForm(templateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = this.reportFormService.customFieldReportForm(result.data);

        this.filterNotInputFields();
        result.data.forEach(element => {
          this.reportFormService.customDataReportForm(this._returnData, element);
          const extra = JSON.parse(element.extra);
          this.getDataSource(extra.dataSourceApi, this._returnData[element.code].idFieldParent);
          this.getDataSource(extra.dataSourceApiL1);
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadDataType() {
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
  }

  loadComponentUI() {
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

  back() {
    this.basicService.backToPreviousPage(`report-form/management`);
  }

  //#endregion

  //#region Render Report Form

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields, true);
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Submit Form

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
          idFieldParent: value.idFieldParent,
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
        validateRegex: value.validateRegex || value.regex,
      };

      listField.push(newValue);
    }

    const data = {
      ReportTemplate: this.reportTemplate,
      ESRReportDesigns: listField
    }

    this.update(data);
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

  //#region Events

  handleControlDragStart(event) {
    this.draggingElementControl = event.target.cloneNode(true);
  }

  handleControlDragEnd(event) {
    this.draggingElementControl?.remove();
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

  onMoveField(event) {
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

  onSelectControl(event) {
    this.dataTypes = event;
  }

  //#endregion

  //#region Design Field

  onActionSuccess(event) {
    const data = event.data;
    const actionType = event.actionType;
    const isExist = this.currentObjFields.some(element => element.name === data.inputNameOnFile && element.code !== data.idField);
    if (isExist) {
      this.toast.error("Tên trường dữ liệu đã tồn tại");
      return;
    }

    const field: ReportFormFieldsModel = new ReportFormFieldsModel;
    // field.code = event.inputCode;
    field.code = data.idField || this.reportFormService.generateGUID();
    field.name = data.inputNameOnFile;
    field.dataType = data.inputDataType;
    field.type = data.inputDataType;
    field.seqNum = data.inputSeqNum;
    field.seqNumber = data.inputSeqNum;
    field.idFieldParent = data.inputIdFieldParent;
    field.required = data.inputRequired;
    field.validateRegex = data.inputValidateRegex;
    field.regex = data.inputValidateRegex;
    field.componentUI = data.inputComponentUI;
    field.componentUi = data.inputComponentUI;

    field.maxSize = this.reportFormService.convertToNumber(data.inputMaxSize);
    field.maxValue = data.inputMaxValue || undefined;
    field.minSize = this.reportFormService.convertToNumber(data.inputMinSize);
    field.minValue = data.inputMinValue || undefined;

    data.inputMaxSize = this.reportFormService.convertToNumber(data.inputMaxSize);
    data.inputMaxValue = data.inputMaxValue || undefined;
    data.inputMinSize = this.reportFormService.convertToNumber(data.inputMinSize);
    data.inputMinValue = data.inputMinValue || undefined;

    field.dataSourceType = data.inputDataSourceType;
    field.dataSourceCode = data.inputDataSourceCode;

    field.dataSourceApiL1 = data.inputDataSourceApiL1;
    field.dataSourceCodeL1 = data.inputDataSourceCodeL1;
    field.dataSourceCustom = this.reportFormService.convertToDynamicDataSource(data.inputDataSourceCustom);

    field.apiURL = data.inputDataSourceApi;
    field.apiUrl = data.inputDataSourceApi;
    field.inputField = data;
    field.note = data.inputNote;
    if (field.apiURL) this.loadEntData(field.apiURL);

    this.resizeField(data.idField, field);

    this.orderField(field);

    this._returnData[field.code] = field;
    // this.filterNotInputFields();
    this.getDataSource(data.inputDataSourceApi, field.idFieldParent);
    this.getDataSource(data.inputDataSourceApiL1);
  }

  onEditField(id) {
    if (id) {
      const editField = this.currentObjFields.find(element => element.code === id);
      const data = (editField as ReportFormFieldsModel).inputField;
      this.selectedDataType = { name: editField.name, code: editField.dataType };
      if (data) {
        this._actionModal.open(data, null, null, "update", id, this.reportFormService.convertToNumber(editField.seqNum));
      } else {
        const extra = JSON.parse(editField.extra);
        const renderData = {
          inputDataType: editField.dataType,
          inputMinSize: this.reportFormService.convertToNumber(editField.minSize),
          inputMaxSize: this.reportFormService.convertToNumber(editField.maxSize),
          inputMinValue: this.reportFormService.convertToNumber(editField.minValue),
          inputMaxValue: this.reportFormService.convertToNumber(editField.maxValue),
          inputValidateRegex: editField.validateRegex,
          inputIdFieldParent: extra.idFieldParent,
          inputRequired: editField.required,
          inputNote: extra.note,
          inputComponentUI: editField.componentUI,
          inputNameOnFile: editField.name,
          inputDataSourceType: extra.dataSourceType,
          inputDataSourceApi: extra.dataSourceApi,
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
        this._actionModal.open(renderData, null, null, "update", id, this.reportFormService.convertToNumber(editField.seqNum));
      }
    }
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
  }

  //#endregion

  //#region Utilities

  async getDataSource(url: string, idFieldParent: string = '') {
    let apiUrl = url;
    if (!apiUrl) return;

    this._returnData = { ...this._returnData };
    if (idFieldParent) {
      const value = this._returnData[idFieldParent].value;
      const valueFieldParent = typeof value === 'string' ? value : value?.code;
      if (!valueFieldParent) return;
      apiUrl = apiUrl
        .replace('District', 'District/of/' + valueFieldParent)
        .replace('Ward', 'Ward/of/' + valueFieldParent);

      const result = await this.fieldsService.getSelectboxForPopupEditor(apiUrl).toPromise();
      if (result['code'] !== 0) return;

      this.dataSourceStore.push({
        url: apiUrl,
        data: result['data'],
        idFieldParent: idFieldParent
      });
    } else {
      const dataSource = this.dataSourceStore.find(element => element.url === apiUrl);
      if (dataSource?.data) return dataSource;
    }
  }

  resizeField(idField, field) {
    if (idField) {
      this.isCreatePage = false;
      const index = this.currentObjFields.findIndex(element => element.code === idField);
      field.fieldSize = this.currentObjFields[index].fieldSize;
      this.currentObjFields[index] = field;
    } else {
      this.isCreatePage = true;
      field.fieldSize = this.fieldDefaultSize;

      this.currentObjFields.push(field);
    }
  }

  orderField(field) {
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
}
