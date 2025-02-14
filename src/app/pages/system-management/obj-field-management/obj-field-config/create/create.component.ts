import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { CreateObjFieldModel, LayerFieldsModel, } from '@shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ReportFormDataTypeModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ModelType } from '@app/shared/enums/model-type.enum';

@Component({
  selector: 'create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

  @Input() size: string;
  @Output() onCreateSuccess = new EventEmitter<object>();

  @ViewChild('createNameModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  actionFormGroup: FormGroup;
  isCreateModal: boolean = false;
  isCollapsed:boolean = true;
  listDataType;
  objClassCode = "";
  selectedDataTypeFieldCode: string = "";
  data: LayerFieldsModel = this.layerListService.sampleLayerField;
  listFieldSingleCombobox = [];
  dataSourceApis = [
    { id: "0", name: "global_resource_type_general", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMCCA&sortBy=name" },
    { id: "1", name: "global_resource_type_sct", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMITCA&sortBy=name" },
    { id: "2", name: "global_resource_type_objClass", apiUrl: "{SystemApiURL}/objClass?funcModuleCodes=FMITDE,FMITDA,FMELM&sortOrder=asc&sortBy=funcModuleCode" },
    { id: "3", name: "global_resource_type_custom", apiUrl: "" },
  ];
  dataTypeSingleCombobox = "single-combobox";
  dataTypeMultiCombobox = "multi-combobox";
  dataTypeCode = "code";
  dataTypeMail = "mail";
  dataTypePhone = "phone";
  dataTypeString = "string";
  dataTypeFile = "file";

  dataTypeUUI = "uuid";
  apiType2 = "{{SystemApiURL}}/objfieldv2/byCode?objClassCode=InspectionTeam&sortBy=name&level=1";
  listApi = [
    {
      "code": "Position",
      "api": "{CatApiURL}/Position?sortBy=name"
    },
    {
      "code": "StateAgency",
      "api": "{CatApiURL}/StateAgency?sortBy=name"
    },
    {
      "code": "Ethnic",
      "api": "{CatApiURL}/Ethnic?sortBy=name"
    },
    {
      "code": "EnterprisesDPI",
      "api": "{ItdApiURL}/EnterprisesDPI?sortBy=name"
    },
    {
      "code": "Gender",
      "api": "{CatApiURL}/Gender?sortBy=name"
    },
    {
      "code": "AttachedFileType",
      "api": "{CatApiURL}/AttachedFileType?sortBy=name"
    },
    {
      "code": "AdministrativeProcedureSector",
      "api": "{CatApiURL}/AdmstrProcedSector?sortBy=name"
    },
    {
      "code": "AdministrativeDocumentType",
      "api": "{CatApiURL}/AdmstrDocType?sortBy=name"
    },
    {
      "code": "LegalDocumentType",
      "api": "{CatApiURL}/LegalDocType?sortBy=name"
    },
    {
      "code": "Career",
      "api": "{CatApiURL}/Career?sortBy=name"
    },
    {
      "code": "Department",
      "api": "{CatApiURL}/Department?sortBy=name"
    },
    {
      "code": "Ward",
      "api": "{CatApiURL}/Ward?sortBy=name"
    },
    {
      "code": "District",
      "api": "{CatApiURL}/District?sortBy=name"
    },
    {
      "code": "Nationality",
      "api": "{CatApiURL}/Nationality?sortBy=name"
    },
    {
      "code": "ProcessingTime",
      "api": "{CatApiURL}/ProcessTime?sortBy=name"
    },
    {
      "code": "AdministrativeProcedure",
      "api": "{CatApiURL}/AdmstrProced?sortBy=name"
    },
    {
      "code": "Province",
      "api": "{CatApiURL}/Province?sortBy=name"
    },
    {
      "code": "FileStatus",
      "api": "{CatApiURL}/FileStatus?sortBy=name"
    },
    {
      "code": "Religion",
      "api": "{CatApiURL}/Religion?sortBy=name"
    },
    {
      "code": "BaseEnt",
      "api": "{ItdApiURL}/BaseEnt?sortBy=name"
    },
    {
      "code": "ProductQuality",
      "api": "{CatApiURL}/ProductQuality?sortBy=name"
    },
    {
      "code": "IndustryTradeTarget",
      "api": "{CatApiURL}/IndustryTradeTarget?sortBy=name"
    },
    {
      "code": "PromulgateAgency",
      "api": "{CatApiURL}/PromulgateAgency?sortBy=name"
    },
    {
      "code": "ExportImportService",
      "api": "{CatApiURL}/ExportImportService?sortBy=name"
    },
    {
      "code": "BusinessAdmstrUnitType",
      "api": "{CatApiURL}/BusinessAdmstrUnitType?sortBy=name"
    },
    {
      "code": "Unit",
      "api": "{CatApiURL}/Unit?sortBy=name"
    },
    {
      "code": "PriceStabilizedGoods",
      "api": "{CatApiURL}/PriceStabilizedGoods?sortBy=name"
    },
    {
      "code": "ExportImportGood",
      "api": "{CatApiURL}/ExportImportGood?sortBy=name"
    },
    {
      "code": "Chemistry",
      "api": "{CatApiURL}/Chemistry?sortBy=name"
    },
    {
      "code": "IndustryTradeSector",
      "api": "{CatApiURL}/IndustryTradeSector?sortBy=name"
    },
    {
      "code": "SupportIndustry",
      "api": "{CatApiURL}/SupportIndustry?sortBy=name"
    },
    {
      "code": "EconomicSector",
      "api": "{CatApiURL}/EconomicSector?sortBy=name"
    },
    {
      "code": "ProductSector",
      "api": "{CatApiURL}/ProductSector?sortBy=name"
    },
    {
      "code": "ProductOfIndustry",
      "api": "{CatApiURL}/ProductOfIndustry?sortBy=name"
    },
    {
      "code": "ProductionEquipmentChemical",
      "api": "{CatApiURL}/ProductionEquipmentChemical?sortBy=name"
    },
    {
      "code": "ProductionEquipmentGas",
      "api": "{CatApiURL}/ProductionEquipmentGas?sortBy=name"
    },
    {
      "code": "ProductionEquipmentElectric",
      "api": "{CatApiURL}/ProductionEquipmentElectric?sortBy=name"
    },
    {
      "code": "ProductionEquipmentWine",
      "api": "{CatApiURL}/ProductionEquipmentWine?sortBy=name"
    },
    {
      "code": "ProductionEquipmentFood",
      "api": "{CatApiURL}/ProductionEquipmentFood?sortBy=name"
    },
    {
      "code": "ProductionEquipmentTobacco",
      "api": "{CatApiURL}/ProductionEquipmentTobacco?sortBy=name"
    },
    {
      "code": "ProductionEquipmentIT",
      "api": "{CatApiURL}/ProductionEquipmentIT?sortBy=name"
    },
    {
      "code": "ProductionEquipmentPetrol",
      "api": "{CatApiURL}/ProductionEquipmentPetrol?sortBy=name"
    },
    {
      "code": "CommodityMarket",
      "api": "{CatApiURL}/CommodityMarket?sortBy=name"
    },
    {
      "code": "FreshFood",
      "api": "{CatApiURL}/FreshFood?sortBy=name"
    },
    {
      "code": "LegalDoc",
      "api": "{CatApiURL}/LegalDoc?sortBy=name"
    },
    {
      "code": "BaseStatus",
      "api": "{CatApiURL}/BaseStatus?sortBy=name"
    },
    {
      "code": "FoodCoInspect",
      "api": ""
    },
    {
      "code": "FoodProTraEstabtInspect",
      "api": ""
    }
  ]
  constructor(public authService: AuthService, private layerListService: LayerListService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal, public reportFormService: ReportFormService,) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
    this.actionFormGroup = new FormGroup({
      code: new FormControl('', [Validators.required, Validator.CodePlusValidator]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      seqNum: new FormControl('', [Validators.required, Validators.max(99), Validators.min(1)]),
      required: new FormControl('', [Validators.required]),
      allowShare: new FormControl('', [Validators.required]),
      allowStatistic: new FormControl('', []),
      dataType: new FormControl('', [Validators.required]),
      maxLength: new FormControl(255, [Validators.min(1)]),
      dataSourceType: new FormControl('', []),
      dataSourceCode: new FormControl('', []),
      dataSourceApi: new FormControl('', []),
      dataSourceApiL1: new FormControl('', []),
      dataSourceCodeL1: new FormControl('', []),
    })
    this.loadDataType();
  }

  ngOnInit(): void {
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get seqNum() {
    return this.actionFormGroup.get('seqNum');
  }
  get required() {
    return this.actionFormGroup.get('required');
  }
  get allowStatistic() {
    return this.actionFormGroup.get('allowStatistic');
  }
  get dataType() {
    return this.actionFormGroup.get('dataType');
  }
  get maxLength() {
    return this.actionFormGroup.get('maxLength');
  }

  get dataSourceType() {
    return this.actionFormGroup.get('dataSourceType');
  }

  get dataSourceCode() {
    return this.actionFormGroup.get('dataSourceCode');
  }
  get dataSourceApi() {
    return this.actionFormGroup.get('dataSourceApi');
  }
  get dataSourceApiL1() {
    return this.actionFormGroup.get('dataSourceApiL1');
  }
  get dataSourceCodeL1() {
    return this.actionFormGroup.get('dataSourceCodeL1');
  }

  clickLink() {
    let createData = this.getDataCreate();
    this.submit(createData);
  }

  getDataCreate(): CreateObjFieldModel {
    let form = this.actionFormGroup.value;
    let componentUI = this.getDataTypeDetail(form.dataType).componentUi;
    let regex = null;
    let dataType = this.getDataTypeSubmit();
    if(dataType == this.dataTypeCode){
      dataType = this.dataTypeUUI;
      regex = this.getDataTypeDetail(form.dataType).validateRegex
    }
    if(dataType == this.dataTypeMail || dataType == this.dataTypePhone){
      dataType = this.dataTypeString;
      regex = this.getDataTypeDetail(form.dataType).validateRegex
    }
    let apiURL = this.getApiUrlSubmit();
    if (form.dataType == this.dataTypeMultiCombobox) {
      dataType = "List<" + dataType + ">";
    }

    let createData = {
      Code: Basic.trimAndRemoveDoubleSpace(form.code),
      name: Basic.trimAndRemoveDoubleSpace(form.name),
      seqNum: parseFloat(form.seqNum),
      ObjClassCode: this.objClassCode,
      required: (this.data.required == 2 || this.data.required == 3) ? this.data.required : parseFloat(form.required),
      componentUI: componentUI,
      apiURL: apiURL,
      DataType: dataType,
      maxSize: form.maxLength,
      AllowShare: parseFloat(form.allowShare),
      ValidateRegex : regex,
    } as CreateObjFieldModel;
    let allowStatsNum = parseFloat(form.allowStatistic);
    if (allowStatsNum === 0 || allowStatsNum === 1) createData.allowStatistic = allowStatsNum;

    return createData;
  }

  getDataTypeSubmit() {
    let form = this.actionFormGroup.value;
    if (form.dataSourceCodeL1 && form.dataSourceCodeL1 != "") {
      return form.dataSourceCodeL1;
    }
    if (form.dataSourceCode && form.dataSourceCode != "") {
      return form.dataSourceCode;
    }
    if (form.dataSourceType == "3" || form.dataType == this.dataTypeMultiCombobox || form.dataType == this.dataTypeSingleCombobox) {
      return "ObjType"
    }
    return form.dataType;
  }

  getApiUrlSubmit() {
    let form = this.actionFormGroup.value;
    if (form.dataSourceType == "3") {
      const objFieldCode = this.objClassCode + '_' + form.code;
      return "{CatApiURL}/ObjType/byObjClass/" + objFieldCode;
    }
    if (form.dataSourceApiL1 && form.dataSourceApiL1 != "") {
      return form.dataSourceApiL1;
    }
    if (form.dataSourceApi && form.dataSourceApi != "") {
      if(form.dataSourceType == "2"){
        return this.apiType2;
      } else {
        const item = this.listApi.find(element => element.code === form.dataSourceCode);
        return item?.api ?? form.dataSourceApi;
      }
    }
    return "";
  }

  open(objClassCode: string, seqNum: number) {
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
    this.objClassCode = objClassCode;
    this.data = new LayerFieldsModel();
    this.loadData(seqNum);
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

  loadData(seqNum: number) {
    this.isCollapsed = true;
    this.actionFormGroup.reset();
    this.actionFormGroup.setValue({
      code: "",
      name: this.data.name ? this.data.name : "",
      seqNum: this.data?.seqNum >= 0 ? this.data.seqNum : (seqNum + 1),
      required: typeof this.data.required === "number" ? this.data.required : "-1",
      allowStatistic: typeof this.data.allowStatistic === "number" ? this.data.allowStatistic : null,
      allowShare : typeof this.data.allowShare === "number" ? this.data.allowShare : 1,
      dataType: "",
      maxLength: 255,
      dataSourceType: "",
      dataSourceCode: "",
      dataSourceApi: "",
      dataSourceApiL1: "",
      dataSourceCodeL1: ""
    });
  }
  loadDataType() {
    this.listDataType = this.reportFormService.getReportFormDataTypeV2();
  }

  getDataTypeDetail(code: string) {
    let dataType = new ReportFormDataTypeModel;
    for (let item of this.listDataType) {
      if (item.code?.toLowerCase() == code?.toLowerCase()) {
        dataType = item;
        break;
      }
    }
    return dataType;
  }

  submit(data: CreateObjFieldModel) {
    this.layerListService.createLayerFieldNameV2(data, data.ObjClassCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("data_sharing-create_fields_succes"));
        this.close();
        this.onCreateSuccess.emit();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onSelectDataTypeField(eventMaxLength) {
    if(eventMaxLength == this.dataTypeString ||
      eventMaxLength == this.dataTypeMail ||
      eventMaxLength == this.dataTypePhone){
      this.isCollapsed = false;
      if(!this.actionFormGroup.controls['maxLength'].valid){
        this.actionFormGroup.controls['maxLength'].setValue('255');
      }
    }
    else if(eventMaxLength == this.dataTypeFile){
      this.isCollapsed = true;
      this.actionFormGroup.controls['maxLength'].setValue('1000');
    }
    else{
      this.isCollapsed = true;
    }
    this.resetSelectDataType();
  }

  checkSelectRequired(data) {
    return this.required == data;
  }

  onChangeSelectboxResourceType($event, dataTypeCode) {
    this.resetSelectDataType();
  }
  resetSelectDataType() {
    this.actionFormGroup.get('dataSourceApi').setValue('');
    this.actionFormGroup.get('dataSourceCode').setValue('');
    this.actionFormGroup.get('dataSourceApiL1').setValue('');
    this.actionFormGroup.get('dataSourceCodeL1').setValue('');
  }
  // onChangeSelectbox(event, dataSourceType) {
  //   this.actionFormGroup.get('dataSourceCode').setValue(event);
  //   this.actionFormGroup.get('dataSourceApi').setValue(`{ReportApiURL}/objField/byCode?classCode=${event}&sortBy=name&level=1`);
  //   this.actionFormGroup.get('dataSourceCodeL1').setValue('');
  //   this.actionFormGroup.get('dataSourceApiL1').setValue('');
  // }
  onChangeSelectboxItem(event, dataSourceType) {
    const code = event.code;
    if (event.type === ModelType.Dynamic) {
      this.actionFormGroup.get('dataSourceCode').setValue(code);
      this.actionFormGroup.get('dataSourceApi').setValue(`api/doit-api-dynamic/v1/DynamicObj?ObjClassCode=${code}`);
    } else {
      this.actionFormGroup.get('dataSourceCode').setValue(code);
      this.actionFormGroup.get('dataSourceApi').setValue(`{ReportApiURL}/objField/byCode?classCode=${code}&sortBy=name&level=1`);
    }
    this.actionFormGroup.get('dataSourceCodeL1').setValue('');
    this.actionFormGroup.get('dataSourceApiL1').setValue('');
  }
  getListFieldSingleCombobox() {

  }

  onChangeSelectboxL1(event) {
    // http://113.161.160.168:7444/doit-api-main/v1/ObjType/byObjClass/CoordinateAgency?searchKey=&sortOrder=asc&sortBy=name
    this.actionFormGroup.get('dataSourceCodeL1').setValue(event.code);
    this.actionFormGroup.get('dataSourceApiL1').setValue(event.apiURL);
  }
  isEnableConfirm() {
    let f = this.actionFormGroup.value;
    let isEnable = false;
    if (f.dataType == this.dataTypeMultiCombobox || f.dataType == this.dataTypeSingleCombobox) {
      if ((!f.dataSourceCode || f.dataSourceCode == "") && f.dataSourceType != "3") {
        isEnable = true;
        return isEnable;
      }
    }
    return this.actionFormGroup.invalid;
  }
}
