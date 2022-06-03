import { Component, OnInit, ViewChild, Output, EventEmitter, Input, OnChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ReportFormService } from '../../shared/services/report-form.service';
import { ProcStepReportFormModel, ReportFormDataTypeModel, ProcStepReportFormDetailModel } from '../../shared/models/report-form.model';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Basic } from '@app/core/lib/basic';


@Component({
  selector: 'create-input-modal',
  templateUrl: './create-input.component.html',
  styleUrls: ['./create-input.component.scss']
})
export class CreateInputComponent implements OnInit, OnChanges {
  @Output() onActionSuccess = new EventEmitter<object>();
  @Input() idForm: string;
  @Input() size: string;
  @Input() selectedDataType: ReportFormDataTypeModel;
  @Input() listField: any;

  actionFormGroup: FormGroup;
  idField: string;
  tagList = [];
  dataSourceApis = [
    { id: "0", name: "global_resource_type_general", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMCCA&sortBy=name" },
    { id: "1", name: "global_resource_type_sct", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMITCA&sortBy=name" },
    { id: "2", name: "global_resource_type_objClass", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMITDE,FMITDA,FMITDL,FMINSP&sortOrder=asc&sortBy=funcModuleCode" },
    { id: "3", name: "global_resource_type_custom", apiUrl: "" },
  ];

  code: string = "PBProcStepEFormDetail";
  subCode: string = "";
  dataTypeCode: string = "";
  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "filetemplateurl", "procstep"];

  @ViewChild('actionEFormInputModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  isCreateModal: boolean = true;
  actionType: string;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  eFormInputData: ProcStepReportFormDetailModel = new ProcStepReportFormDetailModel;
  eFormData: ProcStepReportFormModel = new ProcStepReportFormModel;
  allDataTypes: ReportFormDataTypeModel[] = [];
  allRequimentData: any[] = []
  seqNum;
  listFieldSingleCombobox = [];

  constructor(private mainService: MainService, private authService: AuthService, private modalService: NgbModal,
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private reportFormService: ReportFormService) {
    if (!this.size) this.size = "lg"
    this.actionFormGroup = new FormGroup({
      idField: new FormControl('', []),
      name: new FormControl('', [Validators.required]),
      dataType: new FormControl('', [Validators.required]),
      maxValue: new FormControl('', [Validator.NumberValidator]),
      minValue: new FormControl('', [Validator.NumberValidator]),
      maxSize: new FormControl('', [Validator.NumberValidator]),
      minSize: new FormControl('', [Validator.NumberValidator]),
      require: new FormControl('', []),
      idFieldParent: new FormControl('', []),
      note: new FormControl('', [Validator.TextValidator]),
      dataSourceType: new FormControl('', []),
      dataSourceApi: new FormControl('', []),
      dataSourceCode: new FormControl('', []),
      dataSourceApiL1: new FormControl('', []),
      dataSourceCodeL1: new FormControl('', []),
    })
  }

  ngOnInit(): void {
    this.loadObjFields();
    this.getDataToRenderSelectbox();
  }

  ngOnChanges(): void {
    if (this.selectedDataType) {
      this.actionFormGroup.get('dataType').setValue(this.selectedDataType.code);
    }

    this.getListFieldSingleCombobox();
  }

  get name() {
    return this.actionFormGroup.get('name');
  }
  get dataType() {
    return this.actionFormGroup.get('dataType');
  }
  get maxValue() {
    return this.actionFormGroup.get('maxValue');
  }
  get minValue() {
    return this.actionFormGroup.get('minValue');
  }
  get maxSize() {
    return this.actionFormGroup.get('maxSize');
  }
  get minSize() {
    return this.actionFormGroup.get('minSize');
  }
  get require() {
    return this.actionFormGroup.get('require');
  }
  get idFieldParent() {
    return this.actionFormGroup.get('idFieldParent');
  }
  get note() {
    return this.actionFormGroup.get('note');
  }
  get dataSourceType() {
    return this.actionFormGroup.get('dataSourceType');
  }
  get dataSourceApi() {
    return this.actionFormGroup.get('dataSourceApi');
  }
  get dataSourceCode() {
    return this.actionFormGroup.get('dataSourceCode');
  }
  get dataSourceApiL1() {
    return this.actionFormGroup.get('dataSourceApiL1');
  }
  get dataSourceCodeL1() {
    return this.actionFormGroup.get('dataSourceCodeL1');
  }

  clickLink() {
    let form = this.actionFormGroup.value;
    let dataType = this.getDataTypeDetail(form.dataType);
    let data = {
      idField: this.idField,
      appliedFields: ["inputDataType", "inputMinSize", "inputMaxSize", "inputMinValue", "inputMaxValue", "inputValidateRegex", "inputRequired", "inputNote", "inputComponentUI", "inputComponentUI", "inputNameOnFile"],
      inputDataType: dataType.code,
      inputMinSize: (form.dataType === "string" || form.dataType === "code" || form.dataType === "mail" || form.dataType === "phone") ? parseFloat(form.minSize) : null,
      inputMaxSize: (form.dataType === "string" || form.dataType === "code" || form.dataType === "mail" || form.dataType === "phone") ? parseFloat(form.maxSize) : null,
      inputMinValue: (form.dataType === "int" || form.dataType === "decimal") ? parseFloat(form.minValue) : null,
      inputMaxValue: (form.dataType === "int" || form.dataType === "decimal") ? parseFloat(form.maxValue) : null,
      inputValidateRegex: dataType.validateRegex,
      inputIdFieldParent: form.idFieldParent,
      inputRequired: form.require,
      inputNote: form.note,
      inputComponentUI: dataType.componentUi,
      inputNameOnFile: form.name,
      inputDataSourceType: form.dataSourceType,
      inputDataSourceApi: form.dataSourceApi,
      inputDataSourceCode: form.dataSourceCode,
      inputDataSourceApiL1: form.dataSourceApiL1,
      inputDataSourceCodeL1: form.dataSourceCodeL1,
      inputDataSourceCustom: this.tagList,
      inputSeqNum: this.seqNum,
      procStepEForm: {
        id: this.idForm
      }
    }

    this.onActionSuccess.emit({ data, actionType: this.actionType });
    this.close();
    // if (this.isCreateModal) this.create(data);
    // else this.update(this.eFormInputData.id, data);
  }

  open(eFormInputData, eFormData: ProcStepReportFormModel, dataTypeCode: string, actionType: string, idField: string = "", seqNum: number) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.dataTypeCode = dataTypeCode;
    this.actionType = actionType;
    this.eFormInputData = eFormInputData;
    this.eFormData = eFormData;
    this.idField = idField;
    this.seqNum = seqNum;
    this.checkActionType();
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

  checkActionType() {
    if (this.actionType == "create") {
      this.isCreateModal = true;
      this.eFormInputData = null;
      this.actionFormGroup.reset({
        "idField": "",
        "name": "",
        "dataType": this.dataTypeCode,
        "maxSize": null,
        "minSize": null,
        "maxValue": null,
        "minValue": null,
        "require": "",
        "idFieldParent": "",
        "note": "",
        "dataSourceType": "",
        "dataSourceApi": "",
        "dataSourceCode": "",
        "dataSourceApiL1": "",
        "dataSourceCodeL1": "",
      });
      this.tagList = [];
    }
    else if (this.actionType == "update") {
      this.isCreateModal = false;
      this.actionFormGroup.setValue({
        "idField": this.idField,
        "name": this.eFormInputData.inputNameOnFile ? this.eFormInputData.inputNameOnFile : "",
        "dataType": this.eFormInputData.inputDataType ? this.eFormInputData.inputDataType : "",
        "maxSize": typeof this.eFormInputData.inputMaxSize == "number" ? this.eFormInputData.inputMaxSize : null,
        "minSize": typeof this.eFormInputData.inputMinSize == "number" ? this.eFormInputData.inputMinSize : null,
        "maxValue": typeof this.eFormInputData.inputMaxValue == "number" ? this.eFormInputData.inputMaxValue : null,
        "minValue": typeof this.eFormInputData.inputMinValue == "number" ? this.eFormInputData.inputMinValue : null,
        "require": this.eFormInputData.inputRequired ? this.eFormInputData.inputRequired : "",
        "idFieldParent": this.eFormInputData.inputIdFieldParent ? this.eFormInputData.inputIdFieldParent : "",
        "note": this.eFormInputData.inputNote ? this.eFormInputData.inputNote : "",
        "dataSourceType": this.eFormInputData.inputDataSourceType ? this.eFormInputData.inputDataSourceType : "",
        "dataSourceApi": this.eFormInputData.inputDataSourceApi ? this.eFormInputData.inputDataSourceApi : "",
        "dataSourceCode": this.eFormInputData.inputDataSourceCode ? this.eFormInputData.inputDataSourceCode : "",
        "dataSourceApiL1": this.eFormInputData.inputDataSourceApiL1 ? this.eFormInputData.inputDataSourceApiL1 : "",
        "dataSourceCodeL1": this.eFormInputData.inputDataSourceCodeL1 ? this.eFormInputData.inputDataSourceCodeL1 : "",
      });
      this.tagList = this.eFormInputData.inputDataSourceCustom ? this.eFormInputData.inputDataSourceCustom : []
    }
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  //#region Auto Form
  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  getDataToRenderSelectbox() {
    this.allDataTypes = this.reportFormService.getReportFormDataType();
    this.allRequimentData = this.reportFormService.getEFormRequiment();
  }

  getDataTypeDetail(code: string) {
    let dataType = new ReportFormDataTypeModel;
    for (let item of this.allDataTypes) {
      if (item.code?.toLowerCase() == code?.toLowerCase()) {
        dataType = item;
        break;
      }
    }
    return dataType;
  }
  //#endregion

  //#region submit data
  create(data) {
    this.reportFormService.createProcStepEFormDetail(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("busi-proc-e_form_design_create_success"));
        this.close();
        this.onActionSuccess.emit();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data) {
    this.reportFormService.updateProcStepEFormDetail(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("busi-proc-e_form_design_update_success"));
        this.close();
        this.onActionSuccess.emit();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  onChangeSelectboxResourceType($event, dataTypeCode) {
    if (dataTypeCode == '2') {
      this.actionFormGroup.get('dataSourceApi').setValue('');
    }
    this.actionFormGroup.get('idFieldParent').setValue('');
    this.actionFormGroup.get('dataSourceCode').setValue('');
    this.actionFormGroup.get('dataSourceApiL1').setValue('');
    this.actionFormGroup.get('dataSourceCodeL1').setValue('');
    this.tagList = [];
  }

  onTagsChanged(event) {
    if (event.change === 'add') {
      const sameTags = this.tagList.filter(element => element.displayValue === event.tag.displayValue);
      if (sameTags.length > 1) {
        const index = this.tagList.map(element => element.displayValue).lastIndexOf(event.tag.displayValue);
        this.tagList.splice(index, 1);
      }
    }
  }

  onChangeSelectbox(event, dataSourceType) {
    if (dataSourceType == 'parent') {
      this.actionFormGroup.get('idFieldParent').setValue(event);
    } else if (dataSourceType == '2') {
      // http://113.161.160.168:7444/doit-api-report/v1/objField/byCode?classCode=InspectionPlan&searchKey=&sortOrder=asc&sortBy=name&level=1
      this.actionFormGroup.get('dataSourceCode').setValue(event);
      this.actionFormGroup.get('dataSourceApi').setValue(`{ReportApiURL}/objField/byCode?classCode=${event}&sortBy=name&level=1`);
      // this.actionFormGroup.get('dataSourceApi').setValue(`{MainApiURL}/ObjType/byObjClass/${event}?sortBy=name`);
      this.actionFormGroup.get('idFieldParent').setValue('');
      this.actionFormGroup.get('dataSourceCodeL1').setValue('');
      this.actionFormGroup.get('dataSourceApiL1').setValue('');
    } else {
      this.actionFormGroup.get('idFieldParent').setValue('');
      this.actionFormGroup.get('dataSourceCode').setValue(event);
      this.actionFormGroup.get('dataSourceApi').setValue(`{MainApiURL}/${event}?sortBy=name`);
    }
  }

  onChangeSelectboxL1(event) {
    // http://113.161.160.168:7444/doit-api-main/v1/ObjType/byObjClass/CoordinateAgency?searchKey=&sortOrder=asc&sortBy=name
    this.actionFormGroup.get('idFieldParent').setValue('');
    this.actionFormGroup.get('dataSourceCodeL1').setValue(event.code);
    this.actionFormGroup.get('dataSourceApiL1').setValue(event.apiURL);
  }

  getListFieldSingleCombobox() {
    if (!this.listField) return;
    this.listFieldSingleCombobox = [];
    for (const key in this.listField) {
      if (key === this.actionFormGroup.get('idField').value) continue;
      if (this.listField[key].type !== 'single-combobox') continue;
      this.listFieldSingleCombobox.push({ ...this.listField[key], code: key });
    }
  }

}