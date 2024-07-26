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
import { CaseNumberModel, CaseNumberReferenceModel, CompositeModel, DataType, GroupPeopleModel, GroupPeopleReferenceModel, MeetModel, MeetTypeModel, ResultModel, UnitModel } from '@app/shared/models/receivingCitizens.model';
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
  caseNumberId: any;
  groupPeopleId: any;
  meetId: any;
  meetId1: any;
  meetId2: any;
  meetId3: any;
  resultId1: any;
  resultId2: any;
  dataComposite: any;
  _returnData: object = {};
  objFields: any[] = [];
  caseNumbers: CaseNumberModel[] = [];
  groupPeople: GroupPeopleModel[] = [];
  meetTypes: MeetTypeModel[] = [];
  caseNumberReferences: CaseNumberReferenceModel[] = [];
  groupPeopleReferences: GroupPeopleReferenceModel[] = [];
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
  async handleSubmit1() {
    if (this.isCreateModal) {
      const form = this.formGroup1.value;
      let data: CaseNumberModel;
      let data2: GroupPeopleModel;
      data = {
        MeetFirstTime: form.tiepLanDauThuongXuyenCapHuyen || '0',
        MeetManyTime: form.tiepNhieuLanThuongXuyenCapHuyen || '0'
      };
      await this._createCaseNumber(data);
      data2 = {
        MeetFirstTime: form.soDoanTiepLanDauThuongXuyenCapHuyen || '0',
        MeetManyTime: form.soDoanTiepNhieuLanThuongXuyenCapHuyen || '0',
        NumberPeopleMeet: form.soNguoiTrongDoanDuocTiepThuongXuyenCapHuyen || '0',
        NumberGroupMeet: form.soDoanDuocTiepThuongXuyenCapHuyen || '0',
      };
      await this._createGroupPeople(data2);
      let meetOftenData: MeetModel = {
        MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form.soLuotTiepThuongXuyenCapHuyen || '0',
        NumberPeopleMeet: form.soNguoiDuocTiepThuongXuyenCapHuyen || '0',
        NumberPeriodsMeet: "" || '0'
      };
      await this._createMeet(meetOftenData);
      const form2 = this.formGroup2.value;
      let data3: CaseNumberModel;
      let data4: GroupPeopleModel;
      data3 = {
        MeetFirstTime: form2.tiepLanDauThuTruongCapHuyen || '0',
        MeetManyTime: form2.tiepNhieuLanThuTruongCapHuyen || '0'
      };
      await this._createCaseNumber(data3);
      data4 = {
        MeetFirstTime: form2.soDoanTiepLanDauThuTruongCapHuyen || '0',
        MeetManyTime: form2.soDoanTiepNhieuLanThuTruongCapHuyen || '0',
        NumberPeopleMeet: form2.soNguoiTrongDoanDuocTiepThuTruongCapHuyen || '0',
        NumberGroupMeet: form2.soDoanDuocTiepThuTruongCapHuyen || '0',
      };
      await this._createGroupPeople(data4);
      let chiefMeetData: MeetModel = {
        MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form2.soLuotTiepThuTruongCapHuyen || '0',
        NumberPeopleMeet: form2.soNguoiDuocTiepThuTruongCapHuyen || '0',
        NumberPeriodsMeet: form2.soKyTiepThuTruongCapHuyen || '0'
      };
      await this._createMeet(chiefMeetData);


      const form3 = this.formGroup3.value;
      let data5: CaseNumberModel;
      let data6: GroupPeopleModel;
      data5 = {
        MeetFirstTime: form3.tiepLanDauUyQuyenCapHuyen || '0',
        MeetManyTime: form3.tiepNhieuLanUyQuyenCapHuyen || '0'
      };
      await this._createCaseNumber(data5);
      data6 = {
        MeetFirstTime: form3.soDoanTiepLanDauUyQuyenCapHuyen || '0',
        MeetManyTime: form3.soDoanTiepNhieuLanUyQuyenCapHuyen || '0',
        NumberPeopleMeet: form3.soNguoiTrongDoanDuocTiepUyQuyenCapHuyen || '0',
        NumberGroupMeet: form3.soDoanDuocTiepUyQuyenCapHuyen || '0',
      };
      await this._createGroupPeople(data6);
      let authorizationMeetData: MeetModel = {
        MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form3.soLuotTiepUyQuyenCapHuyen || '0',
        NumberPeopleMeet: form3.soNguoiDuocTiepUyQuyenCapHuyen || '0',
        NumberPeriodsMeet: form3.soKyTiepUyQuyenCapHuyen || '0'
      };
      await this._createMeet(authorizationMeetData);
      let districtLevelResult: ResultModel = {
        unit: {
          code: "DISTRICT_LEVEL",
          objClass: "Unit"
        },
        Meets: [
          {
            id: this.meetId1,
          },
          {
            id: this.meetId2,
          },
          {
            id: this.meetId3,
          }
        ]
      };
      await this._createResult(districtLevelResult)
    }else {
      const form = this.formGroup1.value;
      let data: CaseNumberModel;
      let data2: GroupPeopleModel;
      data = {
        MeetFirstTime: form.tiepLanDauThuongXuyenCapHuyen || '0',
        MeetManyTime: form.tiepNhieuLanThuongXuyenCapHuyen || '0'
      };
      await this.getId(this.dataComposite, "MEET_OFTEN", "DISTRICT_LEVEL");
      await this._updateCaseNumber(this.caseNumberId, data);
      data2 = {
        MeetFirstTime: form.soDoanTiepLanDauThuongXuyenCapHuyen || '0',
        MeetManyTime: form.soDoanTiepNhieuLanThuongXuyenCapHuyen || '0',
        NumberPeopleMeet: form.soNguoiTrongDoanDuocTiepThuongXuyenCapHuyen || '0',
        NumberGroupMeet: form.soDoanDuocTiepThuongXuyenCapHuyen || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data2);
      let meetOftenData: MeetModel = {
        MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form.soLuotTiepThuongXuyenCapHuyen || '0',
        NumberPeopleMeet: form.soNguoiDuocTiepThuongXuyenCapHuyen || '0',
        NumberPeriodsMeet: "" || '0'
      };
      await this._updateMeet(this.meetId, meetOftenData);
      const form2 = this.formGroup2.value;
      let data3: CaseNumberModel;
      let data4: GroupPeopleModel;
      data3 = {
        MeetFirstTime: form2.tiepLanDauThuTruongCapHuyen || '0',
        MeetManyTime: form2.tiepNhieuLanThuTruongCapHuyen || '0'
      };
      await this.getId(this.dataComposite, "CHIEF_MEET", "DISTRICT_LEVEL");
      await this._updateCaseNumber(this.caseNumberId, data3);
      data4 = {
        MeetFirstTime: form2.soDoanTiepLanDauThuTruongCapHuyen || '0',
        MeetManyTime: form2.soDoanTiepNhieuLanThuTruongCapHuyen || '0',
        NumberPeopleMeet: form2.soNguoiTrongDoanDuocTiepThuTruongCapHuyen || '0',
        NumberGroupMeet: form2.soDoanDuocTiepThuTruongCapHuyen || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data4);
      let chiefMeetData: MeetModel = {
        MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form2.soLuotTiepThuTruongCapHuyen || '0',
        NumberPeopleMeet: form2.soNguoiDuocTiepThuTruongCapHuyen || '0',
        NumberPeriodsMeet: form2.soKyTiepThuTruongCapHuyen || '0'
      };
      await this._updateMeet(this.meetId, chiefMeetData);

      const form3 = this.formGroup3.value;
      let data5: CaseNumberModel;
      let data6: GroupPeopleModel;
      data5 = {
        MeetFirstTime: form3.tiepLanDauUyQuyenCapHuyen || '0',
        MeetManyTime: form3.tiepNhieuLanUyQuyenCapHuyen || '0'
      };
      await this.getId(this.dataComposite, "AUTHORIZATION_MEET", "DISTRICT_LEVEL");
      await this._updateCaseNumber(this.caseNumberId, data5);
      data6 = {
        MeetFirstTime: form3.soDoanTiepLanDauUyQuyenCapHuyen || '0',
        MeetManyTime: form3.soDoanTiepNhieuLanUyQuyenCapHuyen || '0',
        NumberPeopleMeet: form3.soNguoiTrongDoanDuocTiepUyQuyenCapHuyen || '0',
        NumberGroupMeet: form3.soDoanDuocTiepUyQuyenCapHuyen || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data6);
      let authorizationMeetData: MeetModel = {
        MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form3.soLuotTiepUyQuyenCapHuyen || '0',
        NumberPeopleMeet: form3.soNguoiDuocTiepUyQuyenCapHuyen || '0',
        NumberPeriodsMeet: form3.soKyTiepUyQuyenCapHuyen || '0'
      };
      await this._updateMeet(this.meetId, authorizationMeetData);
      let districtLevelResult: ResultModel = {
        unit: {
          code: "DISTRICT_LEVEL",
          objClass: "Unit"
        },
        Meets: [
          {
            id: this.meetId1,
          },
          {
            id: this.meetId2,
          },
          {
            id: this.meetId3,
          }
        ]
      };
      await this.getResultId(this.dataComposite, "DISTRICT_LEVEL");
      await this._updateResult(this.resultId1, districtLevelResult)
    }


  }
  async handleSubmit2() {
    if (this.isCreateModal) {
      const form4 = this.formGroup4.value;
      let data: CaseNumberModel;
      let data2: GroupPeopleModel;
      data = {
        MeetFirstTime: form4.tiepLanDauThuongXuyenSoNganh || '0',
        MeetManyTime: form4.tiepNhieuLanThuongXuyenSoNganh || '0'
      };
      await this._createCaseNumber(data);
      data2 = {
        MeetFirstTime: form4.soDoanTiepLanDauThuongXuyenSoNganh || '0',
        MeetManyTime: form4.soDoanTiepNhieuLanThuongXuyenSoNganh || '0',
        NumberPeopleMeet: form4.soNguoiTrongDoanDuocTiepThuongXuyenSoNganh || '0',
        NumberGroupMeet: form4.soDoanDuocTiepThuongXuyenSoNganh || '0',
      };
      await this._createGroupPeople(data2);
      let meetOftenData: MeetModel = {
        MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form4.soLuotTiepThuongXuyenSoNganh || '0',
        NumberPeopleMeet: form4.soNguoiDuocTiepThuongXuyenSoNganh || '0',
        NumberPeriodsMeet: "0"
      };
      await this._createMeet(meetOftenData);
      const form5 = this.formGroup5.value;
      let data3: CaseNumberModel;
      let data4: GroupPeopleModel;
      data3 = {
        MeetFirstTime: form5.tiepLanDauThuTruongSoNganh || '0',
        MeetManyTime: form5.tiepNhieuLanThuTruongSoNganh || '0'
      };
      await this._createCaseNumber(data3);
      data4 = {
        MeetFirstTime: form5.soDoanTiepLanDauThuTruongSoNganh || '0',
        MeetManyTime: form5.soDoanTiepNhieuLanThuTruongSoNganh || '0',
        NumberPeopleMeet: form5.soNguoiTrongDoanDuocTiepThuTruongSoNganh || '0',
        NumberGroupMeet: form5.soDoanDuocTiepThuTruongSoNganh || '0',
      };
      await this._createGroupPeople(data4);
      let chiefMeetData: MeetModel = {
        MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form5.soLuotTiepThuTruongSoNganh || '0',
        NumberPeopleMeet: form5.soNguoiDuocTiepThuTruongSoNganh || '0',
        NumberPeriodsMeet: form5.soKyTiepThuTruongSoNganh || '0'
      };
      await this._createMeet(chiefMeetData);


      const form6 = this.formGroup6.value;
      let data5: CaseNumberModel;
      let data6: GroupPeopleModel;
      data5 = {
        MeetFirstTime: form6.tiepLanDauUyQuyenSoNganh || '0',
        MeetManyTime: form6.tiepNhieuLanUyQuyenSoNganh || '0'
      };
      await this._createCaseNumber(data5);
      data6 = {
        MeetFirstTime: form6.soDoanTiepLanDauUyQuyenSoNganh || '0',
        MeetManyTime: form6.soDoanTiepNhieuLanUyQuyenSoNganh || '0',
        NumberPeopleMeet: form6.soNguoiTrongDoanDuocTiepUyQuyenSoNganh || '0',
        NumberGroupMeet: form6.soDoanDuocTiepUyQuyenSoNganh || '0',
      };
      await this._createGroupPeople(data6);
      let authorizationMeetData: MeetModel = {
        MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form6.soLuotTiepUyQuyenSoNganh || '0',
        NumberPeopleMeet: form6.soNguoiDuocTiepUyQuyenSoNganh || '0',
        NumberPeriodsMeet: form6.soKyTiepUyQuyenSoNganh || '0'
      };
      await this._createMeet(authorizationMeetData);
      let departmentResult: ResultModel = {
        unit: {
          code: "DEPARTMENT",
          objClass: "Unit"
        },
        Meets: [
          {
            id: this.meetId1,
          },
          {
            id: this.meetId2,
          },
          {
            id: this.meetId3,
          }
        ]
      };
      await this._createResult(departmentResult)
    } else {
      const form4 = this.formGroup4.value;
      let data: CaseNumberModel;
      let data2: GroupPeopleModel;
      data = {
        MeetFirstTime: form4.tiepLanDauThuongXuyenSoNganh || '0',
        MeetManyTime: form4.tiepNhieuLanThuongXuyenSoNganh || '0'
      };
      await this.getId(this.dataComposite, "MEET_OFTEN", "DEPARTMENT");
      await this._updateCaseNumber(this.caseNumberId, data);
      data2 = {
        MeetFirstTime: form4.soDoanTiepLanDauThuongXuyenSoNganh || '0',
        MeetManyTime: form4.soDoanTiepNhieuLanThuongXuyenSoNganh || '0',
        NumberPeopleMeet: form4.soNguoiTrongDoanDuocTiepThuongXuyenSoNganh || '0',
        NumberGroupMeet: form4.soDoanDuocTiepThuongXuyenSoNganh || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data2);
      let meetOftenData: MeetModel = {
        MeetType: { code: "MEET_OFTEN", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form4.soLuotTiepThuongXuyenSoNganh || '0',
        NumberPeopleMeet: form4.soNguoiDuocTiepThuongXuyenSoNganh || '0',
        NumberPeriodsMeet: "" || '0'
      };
      await this._updateMeet(this.meetId, meetOftenData);
      const form5 = this.formGroup5.value;
      let data3: CaseNumberModel;
      let data4: GroupPeopleModel;
      data3 = {
        MeetFirstTime: form5.tiepLanDauThuTruongSoNganh || '0',
        MeetManyTime: form5.tiepNhieuLanThuTruongSoNganh || '0'
      };
      await this.getId(this.dataComposite, "CHIEF_MEET", "DEPARTMENT");
      await this._updateCaseNumber(this.caseNumberId, data3);
      data4 = {
        MeetFirstTime: form5.soDoanTiepLanDauThuTruongSoNganh || '0',
        MeetManyTime: form5.soDoanTiepNhieuLanThuTruongSoNganh || '0',
        NumberPeopleMeet: form5.soNguoiTrongDoanDuocTiepThuTruongSoNganh || '0',
        NumberGroupMeet: form5.soDoanDuocTiepThuTruongSoNganh || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data4);
      let chiefMeetData: MeetModel = {
        MeetType: { code: "CHIEF_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form5.soLuotTiepThuTruongSoNganh || '0',
        NumberPeopleMeet: form5.soNguoiDuocTiepThuTruongSoNganh || '0',
        NumberPeriodsMeet: form5.soKyTiepThuTruongSoNganh || '0'
      };
      await this._updateMeet(this.meetId, chiefMeetData);

      const form6 = this.formGroup6.value;
      let data5: CaseNumberModel;
      let data6: GroupPeopleModel;
      data5 = {
        MeetFirstTime: form6.tiepLanDauUyQuyenSoNganh || '0',
        MeetManyTime: form6.tiepNhieuLanUyQuyenSoNganh || '0'
      };
      await this.getId(this.dataComposite, "AUTHORIZATION_MEET", "DEPARTMENT");
      await this._updateCaseNumber(this.caseNumberId, data5);
      data6 = {
        MeetFirstTime: form6.soDoanTiepLanDauUyQuyenSoNganh || '0',
        MeetManyTime: form6.soDoanTiepNhieuLanUyQuyenSoNganh || '0',
        NumberPeopleMeet: form6.soNguoiTrongDoanDuocTiepUyQuyenSoNganh || '0',
        NumberGroupMeet: form6.soDoanDuocTiepUyQuyenSoNganh || '0',
      };
      await this._updateGroupPeople(this.groupPeopleId, data6);
      let authorizationMeetData: MeetModel = {
        MeetType: { code: "AUTHORIZATION_MEET", objClass: "MeetType" },
        CaseNumber: { id: this.caseNumberId },
        GroupPeople: { id: this.groupPeopleId },
        NumberMeet: form6.soLuotTiepUyQuyenSoNganh || '0',
        NumberPeopleMeet: form6.soNguoiDuocTiepUyQuyenSoNganh || '0',
        NumberPeriodsMeet: form6.soKyTiepUyQuyenSoNganh || '0'
      };
      await this._updateMeet(this.meetId, authorizationMeetData);
      let districtLevelResult: ResultModel = {
        unit: {
          code: "DEPARTMENT",
          objClass: "Unit"
        },
        Meets: [
          {
            id: this.meetId1,
          },
          {
            id: this.meetId2,
          },
          {
            id: this.meetId3,
          }
        ]
      };
      await this.getResultId(this.dataComposite, "DEPARTMENT");
      await this._updateResult(this.resultId2, districtLevelResult)
    }
  }
  async handleSubmit3() {
    await this.handleSubmit1()
    await this.handleSubmit2()
  }
  async handleSubmit($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data  = AutoFormProcess.ProcessingDataToObject(this._returnData) as DataType;
      if (this.isCreateModal) {
        await this.handleSubmit3()
        let data1: CompositeModel = {
          Name: data.Name,
          ReportFinishAt: data.ReportFinishAt,
          ReportNumber: data.ReportNumber,
          ReportStartAt: data.ReportStartAt,
          ReportTime: data.ReportTime,
          Results: [
            {
              id: this.resultId1
            },
            {
              id: this.resultId2
            }
          ]
        }
        await this._createComposite(data1);
      }
      if (!this.isCreateModal) {
        this.handleSubmit3()
        let data1: CompositeModel = {
          Name: data.Name,
          ReportFinishAt: data.ReportFinishAt,
          ReportNumber: data.ReportNumber,
          ReportStartAt: data.ReportStartAt,
          ReportTime: data.ReportTime,
          Results: [
            {
              id: this.resultId1
            },
            {
              id: this.resultId2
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
  // create CaseNumber
  async _createCaseNumber(data: CaseNumberModel) {
    try {
      const rs = await this._compositeService.createCaseNumber(data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.caseNumberId = result.data.id;
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // update CaseNumber
  async _updateCaseNumber(id: string, data: CaseNumberModel) {
    try {
      const rs = await this._compositeService.updateCaseNumber(id, data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // create GroupPeople
  async _createGroupPeople(data: GroupPeopleModel) {
    try {
      const rs = await this._compositeService.createGroupPeople(data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.groupPeopleId = result.data.id;
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // update GroupPeople
  async _updateGroupPeople(id: string, data: GroupPeopleModel) {
    try {
      const rs = await this._compositeService.updateGroupPeople(id, data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // create Meet
  async _createMeet(data: MeetModel) {
    try {
      const rs = await this._compositeService.createMeet(data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        if (result.data.meetType.code === "MEET_OFTEN") {
          this.meetId1 = result.data.id;
        }
        if (result.data.meetType.code === "CHIEF_MEET") {
          this.meetId2 = result.data.id;
        }
        if (result.data.meetType.code === "AUTHORIZATION_MEET") {
          this.meetId3 = result.data.id;
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // update Meet
  async _updateMeet(id: string, data: MeetModel) {
    try {
      const rs = await this._compositeService.updateMeet(id, data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // create Result
  async _createResult(data: ResultModel) {
    try {
      const rs = await this._compositeService.createResult(data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
        if (result.data.unit.code === "DISTRICT_LEVEL") {
          this.resultId1 = result.data.id;
        }
        if (result.data.unit.code === "DEPARTMENT") {
          this.resultId2 = result.data.id;
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

  // update Result
  async _updateResult(id: string, data: ResultModel) {
    try {
      const rs = await this._compositeService.updateResult(id, data).toPromise();
      const result = rs as ApiReturnModel;
      if (result.code === 0) {
      } else {
        if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      }
    } catch (error) {
      this._toastrService.error(error.message);
    }
  }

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
    if(!this.isCreateModal){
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
  getId(data: any, meetTypeCode: any, unitCode: any){
    if (data.results) {
      data.results.forEach((result: any) => {
        if (result.unit.code === unitCode) {
          result.meets.forEach((meet: any) => {
            if (meet.meetType.code === meetTypeCode) {
              this.caseNumberId = meet.caseNumber.id;
              this.groupPeopleId = meet.groupPeople.id;
              this.meetId = meet.id;
            }
          });
        }
      });
    }
  }
  getResultId(data: any, unitCode: any){
    if (data.results) {
      data.results.forEach((result: any) => {
        if (result.unit.code === unitCode) {
          if(unitCode == "DISTRICT_LEVEL") this.resultId1 = result.id
          if(unitCode == "DEPARTMENT") this.resultId2 = result.id
        }
      });
    }
  }
  //#endregion
}
