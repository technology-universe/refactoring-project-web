import { Component, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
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
import { CreateInputComponent } from '../create-input/create-input.component';
import { EFormDataTypeModel } from '@app/pages/report-form/shared/models/e-form.model';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('container') container: ViewContainerRef;  
  @ViewChild(CreateInputComponent) _actionModal: CreateInputComponent;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  isEditCoord: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFieldsAgriIndFacility;

  dataId: string = "";
  showingData;
  currentObjFields: LayerFieldsModel[] = [];
  entsData: BaseEntModel[] = [];
  extendedCode: string = "";
  mapShape: ShapeModel = new ShapeModel;

  dataTypes = [{
    name: 'global_datatype_string',
    code: 'string',
    componentUi: 'InputText',
    validateRegex: RegexType.TEXT
  }, {
    name: 'global_datatype_int',
    code: 'int',
    componentUi: 'InputText',
    validateRegex: RegexType.NUM_INT
  }, {
    name: 'global_datatype_decimal',
    code: 'decimal',
    componentUi: 'InputText',
    validateRegex: RegexType.NUM_DEC
  }, {
    name: 'global_datatype_code',
    code: 'code',
    componentUi: 'InputText',
    validateRegex: RegexType.CODE
  }, {
    name: 'global_datatype_mail',
    code: 'mail',
    componentUi: 'InputText',
    validateRegex: RegexType.MAIL
  }, {
    name: 'global_datatype_phone',
    code: 'phone',
    componentUi: 'InputText',
    validateRegex: RegexType.PHONE
  }, {
    name: 'global_datatype_date',
    code: 'date',
    componentUi: 'Calendar(Date)',
    validateRegex: RegexType.DATE
  }, {
    name: 'global_datatype_time',
    code: 'time',
    componentUi: 'Calendar(Time)',
    validateRegex: RegexType.NONE
  }] as EFormDataTypeModel[];

  private _cloneDraggable;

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
    const fields = [
      {
        "code": "Id",
        "name": "Id cơ sở Công nghiệp nông thôn",
        "nameEn": "Id",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "codeOnDb": "Id",
        "seqNum": 1,
        "required": 2,
        "allowStatistic": 0,
        "preventEdit": 0,
        "validateRegex": "UUID",
        "id": "91b0551b-de2b-49e1-8320-677194f27023"
      },
      {
        "code": "ObjectId",
        "name": "ObjectId",
        "nameEn": "ObjectId",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "TextView",
        "codeOnDb": "OBJECTID",
        "seqNum": 2,
        "required": 2,
        "allowStatistic": 0,
        "preventEdit": 0,
        "id": "ea15f8b2-3566-4665-9d64-efcf4943f634"
      },
      {
        "code": "Name",
        "name": "Cơ sở Công nghiệp nông thôn",
        "nameEn": "Name",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Name",
        "seqNum": 3,
        "required": 3,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 255,
        "validateRegex": "ALPHA_DASH_VN",
        "id": "b3b0eaba-609a-4177-a26d-2dc0f7d8f4ce"
      },
      {
        "code": "Address",
        "name": "Địa chỉ",
        "nameEn": "Address",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Address",
        "seqNum": 4,
        "required": 3,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 255,
        "validateRegex": "ALPHA_DASH_VN",
        "id": "8e1cae08-cee9-44c4-9485-1d75ad9082ca"
      },
      {
        "code": "Code",
        "name": "Mã số cơ sở Công nghiệp - Mã số thuế",
        "nameEn": "Code",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Code",
        "seqNum": 5,
        "required": 3,
        "allowStatistic": 0,
        "preventEdit": 1,
        "maxSize": 20,
        "id": "0736b9d6-295a-47f6-9b13-97386d72452e"
      },
      {
        "code": "PhoneNumber",
        "name": "Số điện thoại liên hệ",
        "nameEn": "PhoneNumber",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "PhoneNumber",
        "seqNum": 6,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "minSize": 10,
        "maxSize": 11,
        "validateRegex": "PHONE_NUMBER",
        "id": "272acda1-8b4d-46b5-a910-e411c58d4c00"
      },
      {
        "code": "Email",
        "name": "Địa chỉ Email liên hệ",
        "nameEn": "Email",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Email",
        "seqNum": 7,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "minSize": 3,
        "maxSize": 100,
        "validateRegex": "EMAIL",
        "id": "d7e47fd6-025f-42c2-aad3-cdd6314a87ff"
      },
      {
        "code": "Website",
        "name": "Tên website",
        "nameEn": "Website",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Website",
        "seqNum": 8,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 255,
        "id": "7b8f5abf-64b4-4381-92ee-b95cb8d958ed"
      },
      {
        "code": "EconomicSectors",
        "name": "Ngành nghề kinh doanh",
        "nameEn": "EconomicSectors",
        "dataType": "List<EconomicSector>",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "apiURL": "{MainApiURL}/EconomicSector?level=4",
        "componentUI": "Combobox(MultiChoice)",
        "codeOnDb": "EconomicSectors",
        "seqNum": 9,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 255,
        "id": "ac83fedf-64ce-4383-8c30-87412d6125b8"
      },
      {
        "code": "LegalRep",
        "name": "Người đại diện pháp luật",
        "nameEn": "LegalRep",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "LegalRep",
        "seqNum": 10,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 255,
        "validateRegex": "ALPHA_DASH_VN",
        "id": "79b0e98b-bdc8-4250-aa28-23a1224919ec"
      },
      {
        "code": "District",
        "name": "Huyện/thị xã/thành phố",
        "nameEn": "District",
        "dataType": "District",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "apiURL": "{MainApiURL}/District/of/74",
        "componentUI": "Combobox(SingleChoice)",
        "codeOnDb": "DistrictCode",
        "seqNum": 12,
        "required": 0,
        "allowStatistic": 1,
        "preventEdit": 0,
        "id": "d7d999e8-d18d-40fb-970f-7f0a4e6e527a"
      },
      {
        "code": "Ward",
        "name": "Phường/xã/thị trấn",
        "nameEn": "Ward",
        "dataType": "Ward",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "apiURL": "{MainApiURL}/Ward/of/{districtCode}",
        "componentUI": "Combobox(SingleChoice)",
        "codeOnDb": "WardCode",
        "seqNum": 14,
        "required": 0,
        "allowStatistic": 1,
        "preventEdit": 0,
        "id": "acf51869-2a27-49b6-b907-4da60c62753d"
      },
      {
        "code": "Note",
        "name": "Ghi chú",
        "nameEn": "Note",
        "dataType": "string",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "InputText",
        "codeOnDb": "Note",
        "seqNum": 15,
        "required": 0,
        "allowStatistic": 0,
        "preventEdit": 0,
        "maxSize": 300,
        "validateRegex": "ALPHA_DASH_VN",
        "id": "fcb1f5e3-5ff5-49ac-a66e-55e4e2befc12"
      },
      {
        "code": "CreatedAt",
        "name": "Thời điểm tạo",
        "nameEn": "CreatedAt",
        "dataType": "DateTime",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "TextView",
        // "codeOnDb": "CreatedAt",
        "seqNum": 16,
        "required": 2,
        "allowStatistic": 0,
        "preventEdit": 1,
        "validateRegex": "DATE_TIME",
        "id": "830a1969-6808-4d84-817a-cdcf77744872"
      },
      {
        "code": "UpdatedAt",
        "name": "Thời điểm cập nhật",
        "nameEn": "UpdatedAt",
        "dataType": "DateTime",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "TextView",
        "codeOnDb": "UpdatedAt",
        "seqNum": 17,
        "required": 2,
        "allowStatistic": 0,
        "preventEdit": 1,
        "validateRegex": "DATE_TIME",
        "id": "2499a026-4bc9-499e-8986-10ec9f441fac"
      },
      {
        "code": "Status",
        "name": "Trạng thái",
        "nameEn": "Status",
        "dataType": "BaseStatus",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "apiURL": "{SystemApiURL}/SysStatus/byObjClass/BaseClass",
        "componentUI": "Combobox(SingleChoice)",
        "codeOnDb": "Status",
        "seqNum": 19,
        "required": 3,
        "allowStatistic": 1,
        "preventEdit": 0,
        "id": "8655e0e0-30f0-41be-8e3b-29b0ffd8923b"
      },
      {
        "code": "StatusUpdAt",
        "name": "Thời điểm trạng thái",
        "nameEn": "StatusUpdAt",
        "dataType": "DateTime",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "TextView",
        "codeOnDb": "StatusUpdAt",
        "seqNum": 20,
        "required": 2,
        "allowStatistic": 1,
        "preventEdit": 1,
        "validateRegex": "DATE_TIME",
        "id": "25935f65-e8a5-416e-bbbb-a62bde0fc73a"
      },
      {
        "code": "Shape",
        "name": "Tọa độ không gian",
        "nameEn": "Shape",
        "dataType": "Shape<double[]>",
        "allowShare": 1,
        "objClassCode": "AgrialIndustrialFacility",
        "componentUI": "GeoPoint",
        "codeOnDb": "SHAPE",
        "seqNum": 21,
        "required": 3,
        "allowStatistic": 0,
        "preventEdit": 0,
        "id": "b0958bd0-0b4d-4921-b5af-5ca8ada6ed67"
      }
    ] as LayerFieldsModel[];
    this.currentObjFields = fields;
    for (let field of this.currentObjFields) {
      if (!field.apiURL) continue;

      this.loadEntData(field.apiURL);
    }

    if (this.isCreatePage) {
      this.showingData = new AgriIndFacilityModel;
      this.filterNotInputFields();
    }
    else {
      this.loadData(this.extendedCode, this.dataId);
    }

    // this.showingData = [
    //   {
    //     "code": "Id",
    //     "name": "Id cơ sở Công nghiệp nông thôn",
    //     "nameEn": "Id",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "codeOnDb": "Id",
    //     "seqNum": 1,
    //     "required": 2,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "validateRegex": "UUID",
    //     "id": "91b0551b-de2b-49e1-8320-677194f27023"
    //   },
    //   {
    //     "code": "ObjectId",
    //     "name": "ObjectId",
    //     "nameEn": "ObjectId",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "TextView",
    //     "codeOnDb": "OBJECTID",
    //     "seqNum": 2,
    //     "required": 2,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "id": "ea15f8b2-3566-4665-9d64-efcf4943f634"
    //   },
    //   {
    //     "code": "Name",
    //     "name": "Cơ sở Công nghiệp nông thôn",
    //     "nameEn": "Name",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Name",
    //     "seqNum": 3,
    //     "required": 3,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 255,
    //     "validateRegex": "ALPHA_DASH_VN",
    //     "id": "b3b0eaba-609a-4177-a26d-2dc0f7d8f4ce"
    //   },
    //   {
    //     "code": "Address",
    //     "name": "Địa chỉ",
    //     "nameEn": "Address",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Address",
    //     "seqNum": 4,
    //     "required": 3,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 255,
    //     "validateRegex": "ALPHA_DASH_VN",
    //     "id": "8e1cae08-cee9-44c4-9485-1d75ad9082ca"
    //   },
    //   {
    //     "code": "Code",
    //     "name": "Mã số cơ sở Công nghiệp - Mã số thuế",
    //     "nameEn": "Code",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Code",
    //     "seqNum": 5,
    //     "required": 3,
    //     "allowStatistic": 0,
    //     "preventEdit": 1,
    //     "maxSize": 20,
    //     "id": "0736b9d6-295a-47f6-9b13-97386d72452e"
    //   },
    //   {
    //     "code": "PhoneNumber",
    //     "name": "Số điện thoại liên hệ",
    //     "nameEn": "PhoneNumber",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "PhoneNumber",
    //     "seqNum": 6,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "minSize": 10,
    //     "maxSize": 11,
    //     "validateRegex": "PHONE_NUMBER",
    //     "id": "272acda1-8b4d-46b5-a910-e411c58d4c00"
    //   },
    //   {
    //     "code": "Email",
    //     "name": "Địa chỉ Email liên hệ",
    //     "nameEn": "Email",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Email",
    //     "seqNum": 7,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "minSize": 3,
    //     "maxSize": 100,
    //     "validateRegex": "EMAIL",
    //     "id": "d7e47fd6-025f-42c2-aad3-cdd6314a87ff"
    //   },
    //   {
    //     "code": "Website",
    //     "name": "Tên website",
    //     "nameEn": "Website",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Website",
    //     "seqNum": 8,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 255,
    //     "id": "7b8f5abf-64b4-4381-92ee-b95cb8d958ed"
    //   },
    //   {
    //     "code": "EconomicSectors",
    //     "name": "Ngành nghề kinh doanh",
    //     "nameEn": "EconomicSectors",
    //     "dataType": "List<EconomicSector>",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "apiURL": "{MainApiURL}/EconomicSector?level=4",
    //     "componentUI": "Combobox(MultiChoice)",
    //     "codeOnDb": "EconomicSectors",
    //     "seqNum": 9,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 255,
    //     "id": "ac83fedf-64ce-4383-8c30-87412d6125b8"
    //   },
    //   {
    //     "code": "LegalRep",
    //     "name": "Người đại diện pháp luật",
    //     "nameEn": "LegalRep",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "LegalRep",
    //     "seqNum": 10,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 255,
    //     "validateRegex": "ALPHA_DASH_VN",
    //     "id": "79b0e98b-bdc8-4250-aa28-23a1224919ec"
    //   },
    //   {
    //     "code": "District",
    //     "name": "Huyện/thị xã/thành phố",
    //     "nameEn": "District",
    //     "dataType": "District",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "apiURL": "{MainApiURL}/District/of/74",
    //     "componentUI": "Combobox(SingleChoice)",
    //     "codeOnDb": "DistrictCode",
    //     "seqNum": 12,
    //     "required": 0,
    //     "allowStatistic": 1,
    //     "preventEdit": 0,
    //     "id": "d7d999e8-d18d-40fb-970f-7f0a4e6e527a"
    //   },
    //   {
    //     "code": "Ward",
    //     "name": "Phường/xã/thị trấn",
    //     "nameEn": "Ward",
    //     "dataType": "Ward",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "apiURL": "{MainApiURL}/Ward/of/{districtCode}",
    //     "componentUI": "Combobox(SingleChoice)",
    //     "codeOnDb": "WardCode",
    //     "seqNum": 14,
    //     "required": 0,
    //     "allowStatistic": 1,
    //     "preventEdit": 0,
    //     "id": "acf51869-2a27-49b6-b907-4da60c62753d"
    //   },
    //   {
    //     "code": "Note",
    //     "name": "Ghi chú",
    //     "nameEn": "Note",
    //     "dataType": "string",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "InputText",
    //     "codeOnDb": "Note",
    //     "seqNum": 15,
    //     "required": 0,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "maxSize": 300,
    //     "validateRegex": "ALPHA_DASH_VN",
    //     "id": "fcb1f5e3-5ff5-49ac-a66e-55e4e2befc12"
    //   },
    //   {
    //     "code": "CreatedAt",
    //     "name": "Thời điểm tạo",
    //     "nameEn": "CreatedAt",
    //     "dataType": "DateTime",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "TextView",
    //     "codeOnDb": "CreatedAt",
    //     "seqNum": 16,
    //     "required": 2,
    //     "allowStatistic": 0,
    //     "preventEdit": 1,
    //     "validateRegex": "DATE_TIME",
    //     "id": "830a1969-6808-4d84-817a-cdcf77744872"
    //   },
    //   {
    //     "code": "UpdatedAt",
    //     "name": "Thời điểm cập nhật",
    //     "nameEn": "UpdatedAt",
    //     "dataType": "DateTime",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "TextView",
    //     "codeOnDb": "UpdatedAt",
    //     "seqNum": 17,
    //     "required": 2,
    //     "allowStatistic": 0,
    //     "preventEdit": 1,
    //     "validateRegex": "DATE_TIME",
    //     "id": "2499a026-4bc9-499e-8986-10ec9f441fac"
    //   },
    //   {
    //     "code": "Status",
    //     "name": "Trạng thái",
    //     "nameEn": "Status",
    //     "dataType": "BaseStatus",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "apiURL": "{SystemApiURL}/SysStatus/byObjClass/BaseClass",
    //     "componentUI": "Combobox(SingleChoice)",
    //     "codeOnDb": "Status",
    //     "seqNum": 19,
    //     "required": 3,
    //     "allowStatistic": 1,
    //     "preventEdit": 0,
    //     "id": "8655e0e0-30f0-41be-8e3b-29b0ffd8923b"
    //   },
    //   {
    //     "code": "StatusUpdAt",
    //     "name": "Thời điểm trạng thái",
    //     "nameEn": "StatusUpdAt",
    //     "dataType": "DateTime",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "TextView",
    //     "codeOnDb": "StatusUpdAt",
    //     "seqNum": 20,
    //     "required": 2,
    //     "allowStatistic": 1,
    //     "preventEdit": 1,
    //     "validateRegex": "DATE_TIME",
    //     "id": "25935f65-e8a5-416e-bbbb-a62bde0fc73a"
    //   },
    //   {
    //     "code": "Shape",
    //     "name": "Tọa độ không gian",
    //     "nameEn": "Shape",
    //     "dataType": "Shape<double[]>",
    //     "allowShare": 1,
    //     "objClassCode": "AgrialIndustrialFacility",
    //     "componentUI": "GeoPoint",
    //     "codeOnDb": "SHAPE",
    //     "seqNum": 21,
    //     "required": 3,
    //     "allowStatistic": 0,
    //     "preventEdit": 0,
    //     "id": "b0958bd0-0b4d-4921-b5af-5ca8ada6ed67"
    //   }
    // ];
    // this.filterNotInputFields();
    // this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
    //   let result = rs as ApiReturnModel;
    //   if (result.code == 0) {
    //     this.currentObjFields = result.data;
    //     for (let field of this.currentObjFields) {
    //       if (!field.apiURL) continue;

    //       this.loadEntData(field.apiURL);
    //     }

    //     if (this.isCreatePage) {
    //       this.showingData = new AgriIndFacilityModel;
    //       this.filterNotInputFields();
    //     }
    //     else {
    //       this.loadData(this.extendedCode, this.dataId);
    //     }
    //   } else {
    //     if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //   }
    // }, error => {
    //   this.toast.error(error.message);
    // })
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
    console.log('handleDragStart', event.target);
    event.target.classList.add('dragging');
  }

  handleControlDragEnd(event) {
    console.log('handleDragEnd', event.target);
    event.target.classList.remove('dragging');
  }

  handleContainerDragOver(event) {
    console.log('handleDragOver', event.target);
    event.preventDefault();
    const draggable = document.querySelector('.dragging');
    this._cloneDraggable = this._cloneDraggable ? this._cloneDraggable : draggable.cloneNode(true);
    this._cloneDraggable.classList.remove('dragging');
  }

  handleContainerDragEnd(event) {
    console.log('handleDragEnd', event.target);
    event.preventDefault();
    const container = document.querySelector('.container:not(.controls)');

    const draggables = document.querySelectorAll('.container:not(.controls) .draggable');

    draggables.forEach((element) => {
      const cloneElement = element.cloneNode(true) as HTMLElement;
      const action = cloneElement.children.namedItem('action');
      const increase = action.children.namedItem('increase');
      const decrease = action.children.namedItem('decrease');

      cloneElement.addEventListener('dragstart', (e) => {
        // e.target.classList.add('dragging');
        console.log(e.target);

      });

      cloneElement.addEventListener('dragend', (e) => {
        // e.target.classList.remove('dragging');
        console.log(e.target);
      });

      // action.addEventListener('click', (e) => {
      //   const actions = document.querySelectorAll('.container:not(.controls) .action');
      //   actions.forEach(action => {
      //     action.classList.remove('expand');
      //   });
      //   e.target.classList.toggle('expand');
      // });

      // increase.addEventListener('click', (e) => {
      //   e.preventDefault();
      //   e.stopPropagation();
      //   const parent = e.target.closest(".draggable");
      //   const classList = parent.classList;
      //   const regex = /\d+/g;
      //   for (const classItem of classList) {
      //     if (classItem.includes('col-')) {
      //       const matches = classItem.match(regex);

      //       if (!matches?.length) break;

      //       const oldSize = Number(matches[0]);

      //       if (oldSize >= 12) break;

      //       const newSize = Number(matches[0]) + 1;
      //       const newClassItem = classItem.replace(oldSize.toString(), newSize.toString());
      //       parent.classList.replace(classItem, newClassItem);
      //       break;
      //     }
      //   }
      // });

      // decrease.addEventListener('click', (e) => {
      //   e.preventDefault();
      //   e.stopPropagation();
      //   const parent = e.target.closest(".draggable");
      //   const classList = parent.classList;
      //   const regex = /\d+/g;
      //   for (const classItem of classList) {
      //     if (classItem.includes('col-')) {
      //       const matches = classItem.match(regex);

      //       if (!matches?.length) break;

      //       const oldSize = Number(matches[0]);

      //       if (oldSize <= 3) break;

      //       const newSize = Number(matches[0]) - 1;
      //       const newClassItem = classItem.replace(oldSize.toString(), newSize.toString());
      //       parent.classList.replace(classItem, newClassItem);
      //       break;
      //     }
      //   }
      // });

      container.replaceChild(cloneElement, element);
    });

    this._cloneDraggable = undefined;
  }

  handleFormDragOver(event) {
    console.log('handleDragOver', event.target);
    event.preventDefault();
    const container = document.querySelector('.container:not(.controls)');
    const afterElement = this.getDragAfterElement(container, event.clientY);
    const draggable = document.querySelector('.dragging');
    this._cloneDraggable = this._cloneDraggable ? this._cloneDraggable : draggable;

    this._actionModal.dataType = this.dataTypes[1];
    this._actionModal.open(null, null, "create");
    if (afterElement === null) {
      
      // this.container.createComponent<AutoFormComponent>(element.)
      // container.appendChild(element);
    } else {
      // container.insertBefore(element, afterElement);
    }
  }

  handleFormDragEnd(event) {
    console.log('handleDragEnd', event.target);
    event.preventDefault();
    this._cloneDraggable = undefined;
  }

  handleActionClick(event) {
    console.log('handleActionClick', event.target);
  }

  handleIncreaseClick(event) {
    console.log('handleIncreaseClick', event.target);
  }

  handleDecreaseClick(event) {
    console.log('handleDecreaseClick', event.target);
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

  onActionSuccess(event) {

  }
}
