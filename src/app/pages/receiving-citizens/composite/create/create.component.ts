import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { CompositeService } from '@app/core/services/receiving-citizens/composite.service';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { CaseNumberModel, CompositeModel, DataType, GroupPeopleModel, MeetModel, MeetTypeModel, ResultModel, UnitModel } from '@app/shared/models/receivingCitizens.model';
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  @Output() onActionSuccess = new EventEmitter<object>();
  formGroup: FormGroup;
  formGroup1: FormGroup;
  formGroup2: FormGroup;
  formGroup3: FormGroup;
  formGroup4: FormGroup;
  formGroup5: FormGroup;
  formGroup6: FormGroup;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  closeResult: string;
  modalReference: NgbModalRef;

  actionType: string = 'create';
  isCreateModal: boolean = true;
  updateDataId: string = '';
  showingData: any;
  caseNumberMeetOftenDistrictLevelId: any;
  caseNumberChiefMeetDistrictLevelId: any;
  caseNumberAuthorizationMeetDistrictLevelId: any;
  groupPeopleMeetOftenDistrictLevelId: any;
  groupPeopleChiefMeetDistrictLevelId: any;
  groupPeopleAuthorizationMeetDistrictLevelId: any;
  caseNumberMeetOftenDepartmentId: any;
  caseNumberChiefMeetDepartmentId: any;
  caseNumberAuthorizationMeetDepartmentId: any;
  groupPeopleMeetOftenDepartmentId: any;
  groupPeopleChiefMeetDepartmentId: any;
  groupPeopleAuthorizationMeetDepartmentId: any;
  meetOftenDistrictLevelId: any;
  meetOftenDepartmentId: any;
  chiefMeetDistrictLevelId: any;
  chiefMeetDepartmentId: any;
  authorizationMeetDistrictLevelId: any;
  authorizationMeetDepartmentId: any;
  resultDistrictLevelId: any;
  resultDepartmentId: any;
  dataComposite: any;
  caseNumberId: any;
  groupPeopleId: any;
  _returnData: object = {};
  objFields: any[] = [];
  caseNumbers: CaseNumberModel[] = [];
  groupPeople: GroupPeopleModel[] = [];
  meetTypes: MeetTypeModel[] = [];
  meets: MeetModel[] = [];
  units: UnitModel[] = [];
  results: ResultModel[] = [];
  composite: CompositeModel;
  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _compositeService: CompositeService,
    private formBuilder: FormBuilder
  ) {
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    this.formGroup1 = this.formBuilder.group({
      soLuotTiepThuongXuyenCapHuyen: ['', []],
      soNguoiDuocTiepThuongXuyenCapHuyen: ['', []],
      tiepLanDauThuongXuyenCapHuyen: ['', []],
      tiepNhieuLanThuongXuyenCapHuyen: ['', []],
      soDoanDuocTiepThuongXuyenCapHuyen: ['', []],
      soNguoiTrongDoanDuocTiepThuongXuyenCapHuyen: ['', []],
      soDoanTiepLanDauThuongXuyenCapHuyen: ['', []],
      soDoanTiepNhieuLanThuongXuyenCapHuyen: ['', []]
    });
    this.formGroup2 = this.formBuilder.group({
      soKyTiepThuTruongCapHuyen: ['', []],
      soLuotTiepThuTruongCapHuyen: ['', []],
      soNguoiDuocTiepThuTruongCapHuyen: ['', []],
      tiepLanDauThuTruongCapHuyen: ['', []],
      tiepNhieuLanThuTruongCapHuyen: ['', []],
      soDoanDuocTiepThuTruongCapHuyen: ['', []],
      soNguoiTrongDoanDuocTiepThuTruongCapHuyen: ['', []],
      soDoanTiepLanDauThuTruongCapHuyen: ['', []],
      soDoanTiepNhieuLanThuTruongCapHuyen: ['', []],
    });
    this.formGroup3 = this.formBuilder.group({
      soKyTiepUyQuyenCapHuyen: ['', []],
      soLuotTiepUyQuyenCapHuyen: ['', []],
      soNguoiDuocTiepUyQuyenCapHuyen: ['', []],
      tiepLanDauUyQuyenCapHuyen: ['', []],
      tiepNhieuLanUyQuyenCapHuyen: ['', []],
      soDoanDuocTiepUyQuyenCapHuyen: ['', []],
      soNguoiTrongDoanDuocTiepUyQuyenCapHuyen: ['', []],
      soDoanTiepLanDauUyQuyenCapHuyen: ['', []],
      soDoanTiepNhieuLanUyQuyenCapHuyen: ['', []],
    });
    this.formGroup4 = this.formBuilder.group({
      soLuotTiepThuongXuyenSoNganh: ['', []],
      soNguoiDuocTiepThuongXuyenSoNganh: ['', []],
      tiepLanDauThuongXuyenSoNganh: ['', []],
      tiepNhieuLanThuongXuyenSoNganh: ['', []],
      soDoanDuocTiepThuongXuyenSoNganh: ['', []],
      soNguoiTrongDoanDuocTiepThuongXuyenSoNganh: ['', []],
      soDoanTiepLanDauThuongXuyenSoNganh: ['', []],
      soDoanTiepNhieuLanThuongXuyenSoNganh: ['', []],
    });
    this.formGroup5 = this.formBuilder.group({
      soKyTiepThuTruongSoNganh: ['', []],
      soLuotTiepThuTruongSoNganh: ['', []],
      soNguoiDuocTiepThuTruongSoNganh: ['', []],
      tiepLanDauThuTruongSoNganh: ['', []],
      tiepNhieuLanThuTruongSoNganh: ['', []],
      soDoanDuocTiepThuTruongSoNganh: ['', []],
      soNguoiTrongDoanDuocTiepThuTruongSoNganh: ['', []],
      soDoanTiepLanDauThuTruongSoNganh: ['', []],
      soDoanTiepNhieuLanThuTruongSoNganh: ['', []],
    });
    this.formGroup6 = this.formBuilder.group({
      soKyTiepUyQuyenSoNganh: ['', []],
      soLuotTiepUyQuyenSoNganh: ['', []],
      soNguoiDuocTiepUyQuyenSoNganh: ['', []],
      tiepLanDauUyQuyenSoNganh: ['', []],
      tiepNhieuLanUyQuyenSoNganh: ['', []],
      soDoanDuocTiepUyQuyenSoNganh: ['', []],
      soNguoiTrongDoanDuocTiepUyQuyenSoNganh: ['', []],
      soDoanTiepLanDauUyQuyenSoNganh: ['', []],
      soDoanTiepNhieuLanUyQuyenSoNganh: ['', []],
    });
    this.formGroup = this.formBuilder.group({
      formGroup1: this.formGroup1,
      formGroup2: this.formGroup2,
      formGroup3: this.formGroup3,
      formGroup4: this.formGroup4,
      formGroup5: this.formGroup5,
      formGroup6: this.formGroup6,
    });
  }

  //#endregion

  //#region Event

  async handleSubmit($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData) as DataType;
      if (this.isCreateModal) {
        const form1 = this.formGroup1.value;
        const form2 = this.formGroup2.value;
        const form3 = this.formGroup3.value;
        const form4 = this.formGroup4.value;
        const form5 = this.formGroup5.value;
        const form6 = this.formGroup6.value;
        let data1: CompositeModel = {
          Id: null,
          Name: data.Name,
          ReportFinishAt: data.ReportFinishAt,
          ReportNumber: data.ReportNumber,
          ReportStartAt: data.ReportStartAt,
          ReportTime: data.ReportTime,
          Results: [
            {
              Id: null,
              unit: {
                code: "DISTRICT_LEVEL",
                objClass: "Unit"
              },
              Meets: [
                {
                  Id: null,
                  MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form1.tiepLanDauThuongXuyenCapHuyen || '0',
                    MeetManyTime: form1.tiepNhieuLanThuongXuyenCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form1.soDoanTiepLanDauThuongXuyenCapHuyen || '0',
                    MeetManyTime: form1.soDoanTiepNhieuLanThuongXuyenCapHuyen || '0',
                    NumberPeopleMeet: form1.soNguoiTrongDoanDuocTiepThuongXuyenCapHuyen || '0',
                    NumberGroupMeet: form1.soDoanDuocTiepThuongXuyenCapHuyen || '0',
                  },
                  NumberMeet: form1.soLuotTiepThuongXuyenCapHuyen || '0',
                  NumberPeopleMeet: form1.soNguoiDuocTiepThuongXuyenCapHuyen || '0',
                  NumberPeriodsMeet: "" || '0'
                },
                {
                  Id: null,
                  MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form2.tiepLanDauThuTruongCapHuyen || '0',
                    MeetManyTime: form2.tiepNhieuLanThuTruongCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form2.soDoanTiepLanDauThuTruongCapHuyen || '0',
                    MeetManyTime: form2.soDoanTiepNhieuLanThuTruongCapHuyen || '0',
                    NumberPeopleMeet: form2.soNguoiTrongDoanDuocTiepThuTruongCapHuyen || '0',
                    NumberGroupMeet: form2.soDoanDuocTiepThuTruongCapHuyen || '0',
                  },
                  NumberMeet: form2.soLuotTiepThuTruongCapHuyen || '0',
                  NumberPeopleMeet: form2.soNguoiDuocTiepThuTruongCapHuyen || '0',
                  NumberPeriodsMeet: form2.soKyTiepThuTruongCapHuyen || '0'
                },
                {
                  Id: null,
                  MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form3.tiepLanDauUyQuyenCapHuyen || '0',
                    MeetManyTime: form3.tiepNhieuLanUyQuyenCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form3.soDoanTiepLanDauUyQuyenCapHuyen || '0',
                    MeetManyTime: form3.soDoanTiepNhieuLanUyQuyenCapHuyen || '0',
                    NumberPeopleMeet: form3.soNguoiTrongDoanDuocTiepUyQuyenCapHuyen || '0',
                    NumberGroupMeet: form3.soDoanDuocTiepUyQuyenCapHuyen || '0',
                  },
                  NumberMeet: form3.soLuotTiepUyQuyenCapHuyen || '0',
                  NumberPeopleMeet: form3.soNguoiDuocTiepUyQuyenCapHuyen || '0',
                  NumberPeriodsMeet: form3.soKyTiepUyQuyenCapHuyen || '0'
                }
              ]
            },
            {
              Id: null,
              unit: {
                code: "DEPARTMENT",
                objClass: "Unit"
              },
              Meets: [
                {
                  Id: null,
                  MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form4.tiepLanDauThuongXuyenSoNganh || '0',
                    MeetManyTime: form4.tiepNhieuLanThuongXuyenSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form4.soDoanTiepLanDauThuongXuyenSoNganh || '0',
                    MeetManyTime: form4.soDoanTiepNhieuLanThuongXuyenSoNganh || '0',
                    NumberPeopleMeet: form4.soNguoiTrongDoanDuocTiepThuongXuyenSoNganh || '0',
                    NumberGroupMeet: form4.soDoanDuocTiepThuongXuyenSoNganh || '0',
                  },
                  NumberMeet: form4.soLuotTiepThuongXuyenSoNganh || '0',
                  NumberPeopleMeet: form4.soNguoiDuocTiepThuongXuyenSoNganh || '0',
                  NumberPeriodsMeet: "" || '0'
                },
                {
                  Id: null,
                  MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form5.tiepLanDauThuTruongSoNganh || '0',
                    MeetManyTime: form5.tiepNhieuLanThuTruongSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form5.soDoanTiepLanDauThuTruongSoNganh || '0',
                    MeetManyTime: form5.soDoanTiepNhieuLanThuTruongSoNganh || '0',
                    NumberPeopleMeet: form5.soNguoiTrongDoanDuocTiepThuTruongSoNganh || '0',
                    NumberGroupMeet: form5.soDoanDuocTiepThuTruongSoNganh || '0',
                  },
                  NumberMeet: form5.soLuotTiepThuTruongSoNganh || '0',
                  NumberPeopleMeet: form5.soNguoiDuocTiepThuTruongSoNganh || '0',
                  NumberPeriodsMeet: form5.soKyTiepThuTruongSoNganh || '0'
                },
                {
                  Id: null,
                  MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: null,
                    MeetFirstTime: form6.tiepLanDauUyQuyenSoNganh || '0',
                    MeetManyTime: form6.tiepNhieuLanUyQuyenSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: null,
                    MeetFirstTime: form6.soDoanTiepLanDauUyQuyenSoNganh || '0',
                    MeetManyTime: form6.soDoanTiepNhieuLanUyQuyenSoNganh || '0',
                    NumberPeopleMeet: form6.soNguoiTrongDoanDuocTiepUyQuyenSoNganh || '0',
                    NumberGroupMeet: form6.soDoanDuocTiepUyQuyenSoNganh || '0',
                  },
                  NumberMeet: form6.soLuotTiepUyQuyenSoNganh || '0',
                  NumberPeopleMeet: form6.soNguoiDuocTiepUyQuyenSoNganh || '0',
                  NumberPeriodsMeet: form6.soKyTiepUyQuyenSoNganh || '0'
                }
              ]
            }
          ]
        }
        await this._createComposite(data1);
      }
      if (!this.isCreateModal) {
        await this.getId(this.dataComposite)
        const form1 = this.formGroup1.value;
        const form2 = this.formGroup2.value;
        const form3 = this.formGroup3.value;
        const form4 = this.formGroup4.value;
        const form5 = this.formGroup5.value;
        const form6 = this.formGroup6.value;
        let data1: CompositeModel = {
          Id: this.dataComposite.id,
          Name: data.Name,
          ReportFinishAt: data.ReportFinishAt,
          ReportNumber: data.ReportNumber,
          ReportStartAt: data.ReportStartAt,
          ReportTime: data.ReportTime,
          Results: [
            {
              Id: this.resultDistrictLevelId,
              unit: {
                code: "DISTRICT_LEVEL",
                objClass: "Unit"
              },
              Meets: [
                {
                  Id: this.meetOftenDistrictLevelId,
                  MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberMeetOftenDistrictLevelId,
                    MeetFirstTime: form1.tiepLanDauThuongXuyenCapHuyen || '0',
                    MeetManyTime: form1.tiepNhieuLanThuongXuyenCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleMeetOftenDistrictLevelId,
                    MeetFirstTime: form1.soDoanTiepLanDauThuongXuyenCapHuyen || '0',
                    MeetManyTime: form1.soDoanTiepNhieuLanThuongXuyenCapHuyen || '0',
                    NumberPeopleMeet: form1.soNguoiTrongDoanDuocTiepThuongXuyenCapHuyen || '0',
                    NumberGroupMeet: form1.soDoanDuocTiepThuongXuyenCapHuyen || '0',
                  },
                  NumberMeet: form1.soLuotTiepThuongXuyenCapHuyen || '0',
                  NumberPeopleMeet: form1.soNguoiDuocTiepThuongXuyenCapHuyen || '0',
                  NumberPeriodsMeet: "" || '0'
                },
                {
                  Id: this.chiefMeetDistrictLevelId,
                  MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberChiefMeetDistrictLevelId,
                    MeetFirstTime: form2.tiepLanDauThuTruongCapHuyen || '0',
                    MeetManyTime: form2.tiepNhieuLanThuTruongCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleChiefMeetDistrictLevelId,
                    MeetFirstTime: form2.soDoanTiepLanDauThuTruongCapHuyen || '0',
                    MeetManyTime: form2.soDoanTiepNhieuLanThuTruongCapHuyen || '0',
                    NumberPeopleMeet: form2.soNguoiTrongDoanDuocTiepThuTruongCapHuyen || '0',
                    NumberGroupMeet: form2.soDoanDuocTiepThuTruongCapHuyen || '0',
                  },
                  NumberMeet: form2.soLuotTiepThuTruongCapHuyen || '0',
                  NumberPeopleMeet: form2.soNguoiDuocTiepThuTruongCapHuyen || '0',
                  NumberPeriodsMeet: form2.soKyTiepThuTruongCapHuyen || '0'
                },
                {
                  Id: this.authorizationMeetDistrictLevelId,
                  MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberAuthorizationMeetDistrictLevelId,
                    MeetFirstTime: form3.tiepLanDauUyQuyenCapHuyen || '0',
                    MeetManyTime: form3.tiepNhieuLanUyQuyenCapHuyen || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleAuthorizationMeetDistrictLevelId,
                    MeetFirstTime: form3.soDoanTiepLanDauUyQuyenCapHuyen || '0',
                    MeetManyTime: form3.soDoanTiepNhieuLanUyQuyenCapHuyen || '0',
                    NumberPeopleMeet: form3.soNguoiTrongDoanDuocTiepUyQuyenCapHuyen || '0',
                    NumberGroupMeet: form3.soDoanDuocTiepUyQuyenCapHuyen || '0',
                  },
                  NumberMeet: form3.soLuotTiepUyQuyenCapHuyen || '0',
                  NumberPeopleMeet: form3.soNguoiDuocTiepUyQuyenCapHuyen || '0',
                  NumberPeriodsMeet: form3.soKyTiepUyQuyenCapHuyen || '0'
                }
              ]
            },
            {
              Id: this.resultDepartmentId,
              unit: {
                code: "DEPARTMENT",
                objClass: "Unit"
              },
              Meets: [
                {
                  Id: this.meetOftenDepartmentId,
                  MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberMeetOftenDepartmentId,
                    MeetFirstTime: form4.tiepLanDauThuongXuyenSoNganh || '0',
                    MeetManyTime: form4.tiepNhieuLanThuongXuyenSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleMeetOftenDepartmentId,
                    MeetFirstTime: form4.soDoanTiepLanDauThuongXuyenSoNganh || '0',
                    MeetManyTime: form4.soDoanTiepNhieuLanThuongXuyenSoNganh || '0',
                    NumberPeopleMeet: form4.soNguoiTrongDoanDuocTiepThuongXuyenSoNganh || '0',
                    NumberGroupMeet: form4.soDoanDuocTiepThuongXuyenSoNganh || '0',
                  },
                  NumberMeet: form4.soLuotTiepThuongXuyenSoNganh || '0',
                  NumberPeopleMeet: form4.soNguoiDuocTiepThuongXuyenSoNganh || '0',
                  NumberPeriodsMeet: "" || '0'
                },
                {
                  Id: this.chiefMeetDepartmentId,
                  MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberChiefMeetDepartmentId,
                    MeetFirstTime: form5.tiepLanDauThuTruongSoNganh || '0',
                    MeetManyTime: form5.tiepNhieuLanThuTruongSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleChiefMeetDepartmentId,
                    MeetFirstTime: form5.soDoanTiepLanDauThuTruongSoNganh || '0',
                    MeetManyTime: form5.soDoanTiepNhieuLanThuTruongSoNganh || '0',
                    NumberPeopleMeet: form5.soNguoiTrongDoanDuocTiepThuTruongSoNganh || '0',
                    NumberGroupMeet: form5.soDoanDuocTiepThuTruongSoNganh || '0',
                  },
                  NumberMeet: form5.soLuotTiepThuTruongSoNganh || '0',
                  NumberPeopleMeet: form5.soNguoiDuocTiepThuTruongSoNganh || '0',
                  NumberPeriodsMeet: form5.soKyTiepThuTruongSoNganh || '0'
                },
                {
                  Id: this.authorizationMeetDepartmentId,
                  MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
                  CaseNumber: {
                    Id: this.caseNumberAuthorizationMeetDepartmentId,
                    MeetFirstTime: form6.tiepLanDauUyQuyenSoNganh || '0',
                    MeetManyTime: form6.tiepNhieuLanUyQuyenSoNganh || '0'
                  },
                  GroupPeople: {
                    Id: this.groupPeopleAuthorizationMeetDepartmentId,
                    MeetFirstTime: form6.soDoanTiepLanDauUyQuyenSoNganh || '0',
                    MeetManyTime: form6.soDoanTiepNhieuLanUyQuyenSoNganh || '0',
                    NumberPeopleMeet: form6.soNguoiTrongDoanDuocTiepUyQuyenSoNganh || '0',
                    NumberGroupMeet: form6.soDoanDuocTiepUyQuyenSoNganh || '0',
                  },
                  NumberMeet: form6.soLuotTiepUyQuyenSoNganh || '0',
                  NumberPeopleMeet: form6.soNguoiDuocTiepUyQuyenSoNganh || '0',
                  NumberPeriodsMeet: form6.soKyTiepUyQuyenSoNganh || '0'
                }
              ]
            }
          ]
        }
        this._updateComposite(this.updateDataId, data1);
      }
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleClose($event) {
    this.close();
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Data
  private async _createComposite(data) {
    try {
      const rs = await this._compositeService.createComposite(data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this._toastrService.success(this._translateService.instant("global_create_success"));
        this.onActionSuccess.emit();
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    } finally {
      this.close();
    }
  }

  private async _updateComposite(id: string, data) {
    try {
      const rs = await this._compositeService.updateComposite(id, data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this._toastrService.success(this._translateService.instant("global_update_success"));
        this.onActionSuccess.emit();
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    } finally {
      this.close();
    }
  }
  loadData() {
    this._compositeService.getComposite(this.updateDataId).subscribe(
      (rs: ApiReturnModel) => {
        if (rs.code === 0) {
          this.dataComposite = rs.data;
          const districtLevelResults = this.dataComposite.results.find(
            (result) => result.unit.code === 'DISTRICT_LEVEL'
          );
          const departmentResults = this.dataComposite.results.find(
            (result) => result.unit.code === 'DEPARTMENT'
          );

          this.resetFormGroups();

          if (districtLevelResults) {
            this.populateFormGroups(
              [this.formGroup1, this.formGroup2, this.formGroup3],
              districtLevelResults.meets
            );
          }

          if (departmentResults) {
            this.populateFormGroups(
              [this.formGroup4, this.formGroup5, this.formGroup6],
              departmentResults.meets
            );
          }
        } else {
          if (!this._authService.checkInvalidResponse(rs)) {
            this._toastrService.error(rs.message);
          }
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  resetFormGroups() {
    [
      this.formGroup1,
      this.formGroup2,
      this.formGroup3,
      this.formGroup4,
      this.formGroup5,
      this.formGroup6,
    ].forEach((formGroup) => formGroup.reset());
  }

  populateFormGroups(formGroups: FormGroup[], meets: any[]) {
    formGroups.forEach((formGroup, index) => {
      const meetData = meets.find(
        (meet) => meet.meetType.code === ['MEET_OFTEN', 'CHIEF_MEET', 'AUTHORIZATION_MEET'][index]
      );
      this.populateFormGroup(formGroup, meetData);
    });
  }

  populateFormGroup(formGroup: FormGroup, meetData: any) {
    if (meetData) {
      const formControls = formGroup.controls;
      Object.keys(formControls).forEach((controlName) => {
        const controlValue = this.getControlValue(meetData, controlName);
        formGroup.get(controlName)?.setValue(controlValue);
      });
    }
  }

  getControlValue(meetData: any, controlName: string) {
    const controlPaths = controlName.split('Cap')[0];

    if (controlPaths.includes('soKyTiep')) {
      return meetData.numberPeriodsMeet;
    } else if (controlPaths.includes('soLuotTiep')) {
      return meetData.numberMeet;
    } else if (controlPaths.includes('soNguoiDuocTiep')) {
      return meetData.numberPeopleMeet;
    } else if (controlPaths.includes('tiepLanDau')) {
      return meetData.caseNumber.meetFirstTime;
    } else if (controlPaths.includes('tiepNhieuLan')) {
      return meetData.caseNumber.meetManyTime;
    } else if (controlPaths.includes('soDoanDuocTiep')) {
      return meetData.groupPeople.numberGroupMeet;
    } else if (controlPaths.includes('soNguoiTrongDoanDuocTiep')) {
      return meetData.groupPeople.numberPeopleMeet;
    } else if (controlPaths.includes('soDoanTiepLanDau')) {
      return meetData.groupPeople.meetFirstTime;
    } else if (controlPaths.includes('soDoanTiepNhieuLan')) {
      return meetData.groupPeople.meetManyTime;
    } else {
      return '';
    }
  }
  //#endregion

  //#region Method

  open(objFields, actionData: any, actionType: string) {
    //reset data
    this.objFields = objFields;
    this.showingData = actionData;
    this.actionType = actionType;
    this.checkActionType(this.actionType);
    if (!this.isCreateModal) {
      this.loadData()
    }
  }

  checkActionType(actionType: string) {
    if (actionType == 'create') {
      this.isCreateModal = true;
      this.showingData = null;
    }

    if (actionType == 'update') {
      this.isCreateModal = false;
      if (this.showingData) this.updateDataId = this.showingData.id;
    }
    this.filterNotInputFields();
    this.openModal();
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

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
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
  }

  close() {
    this.modalReference.close();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.filterObjFields(),
      []
    );
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  filterObjFields() {
    return Basic.filterObjFields(
      this.objFields,
      this.isCreateModal
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }
  getId(data: any) {
    if (data && data.results) {
      data.results.forEach((result: any) => {
        if (result.unit.code === "DISTRICT_LEVEL") {
          this.resultDistrictLevelId = result.id
          result.meets.forEach((meet: any) => {
            if (meet.meetType.code === "MEET_OFTEN") {
              this.caseNumberMeetOftenDistrictLevelId = meet.caseNumber.id;
              this.groupPeopleMeetOftenDistrictLevelId = meet.groupPeople.id;
              this.meetOftenDistrictLevelId = meet.id;
            }
            if (meet.meetType.code === "CHIEF_MEET") {
              this.caseNumberChiefMeetDistrictLevelId = meet.caseNumber.id;
              this.groupPeopleChiefMeetDistrictLevelId = meet.groupPeople.id;
              this.chiefMeetDistrictLevelId = meet.id;
            }
            if (meet.meetType.code === "AUTHORIZATION_MEET") {
              this.caseNumberAuthorizationMeetDistrictLevelId = meet.caseNumber.id;
              this.groupPeopleAuthorizationMeetDistrictLevelId = meet.groupPeople.id;
              this.authorizationMeetDistrictLevelId = meet.id
            }
          });
        } else if (result.unit.code === "DEPARTMENT") {
          this.resultDepartmentId = result.id
          result.meets.forEach((meet: any) => {
            if (meet.meetType.code === "MEET_OFTEN") {
              this.caseNumberMeetOftenDepartmentId = meet.caseNumber.id;
              this.groupPeopleMeetOftenDepartmentId = meet.groupPeople.id;
              this.meetOftenDepartmentId = meet.id;
            }
            if (meet.meetType.code === "CHIEF_MEET") {
              this.caseNumberChiefMeetDepartmentId = meet.caseNumber.id;
              this.groupPeopleChiefMeetDepartmentId = meet.groupPeople.id;
              this.chiefMeetDepartmentId = meet.id;
            }
            if (meet.meetType.code === "AUTHORIZATION_MEET") {
              this.caseNumberAuthorizationMeetDepartmentId = meet.caseNumber.id;
              this.groupPeopleAuthorizationMeetDepartmentId = meet.groupPeople.id;
              this.authorizationMeetDepartmentId = meet.id
            }
          });
        }
      });
    }
  }

  //#endregion
}
