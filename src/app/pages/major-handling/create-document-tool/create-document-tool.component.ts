import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { InfoGeneralComponent } from './tabs/info-general/info-general.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { AdmstrProcedSectorModel, AdmstrProcedModel } from '../shared/models/bp.model';
import { BPService } from '../shared/services/bp.service';
import { InfoPersonalComponent } from './tabs/info-personal/info-personal.component';
import { DocAssginee } from '../shared/models/document.model';
import { DocumentService } from '../shared/services/document.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { SharedFormDataDataService } from '../shared/services/shared-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MainService } from '@app/core/services/main/main.service';

@Component({
  selector: 'create-document-tool',
  templateUrl: './create-document-tool.component.html',
  styleUrls: ['./create-document-tool.component.scss']
})
export class CreateDocumentToolComponent implements OnInit {

  //#region Input, Output

  @ViewChild('tabset') tabset;
  @ViewChild('selectedFormTypeSelectboxSearch') _selectedFormTypeSelectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild('selectedAdmstrProcedSectorSelectboxSearch') _selectedAdmstrProcedSectorSelectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild('selectedAdmstrProcedSelectboxSearch') _selectedAdmstrProcedSelectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild('selectedDocAssgineeSelectboxSearch') _selectedDocAssgineeSelectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild(InfoGeneralComponent) _infoGeneralComponent: InfoGeneralComponent;
  @ViewChild(InfoPersonalComponent) _infoPersonalComponent: InfoPersonalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _activeTab: string;
  private _currentTab: string;

  generalData: any;
  infoPersonalData: any;

  sources: any[] = [];
  listFormType: any[] = [];
  listAdmstrProcedSector: AdmstrProcedSectorModel[] = [];
  listAdmstrProced: AdmstrProcedModel[] = [];
  listDocAssginee: DocAssginee[] = [];
  selectedFormType: any = { id: '' };
  selectedSource: any;
  selectedAdmstrProcedSector: AdmstrProcedSectorModel = null;
  selectedAdmstrProced: AdmstrProcedModel = null;
  selectedDocAssginee: DocAssginee = null;

  amountDocument: number;
  userId: string = CacheAll.getCookie(CacheConst.USER_ID);

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _bpService: BPService,
    private _documentService: DocumentService,
    private _shareData: SharedFormDataDataService,
    private _mainService: MainService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute
  ) {
    this.loadSources();
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.listFormType = [
      {
        id: '1',
        code: '1',
        name: 'Nhập dữ liệu theo Form mẫu',
      },
      {
        id: '2',
        code: '2',
        name: 'Nhập dữ liệu bằng File Excel',
      },
      {
        id: '3',
        code: '3',
        name: 'Danh sách hồ sơ giả lập',
      },
    ];
    // this._loadDocDataConfiguration();
  }

  ngAfterViewInit(): void {
    if (!this._activeTab) {
      this._activeTab = "general-information";
    }
    this.tabset?.select(this._activeTab);
    this._setDefaultData();
    
    // select value 1 & loadDocDataConfiguration
    this._selectedFormTypeSelectboxWSearchComponent.selectedRow(this.listFormType[0]);
  }
  //#endregion

  //#region Data
  
  private loadSources() {
    this._mainService
      .getSortedListObjTypesByObjClass('PBDocumentSource', 'name', 'asc')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          this.sources = result.code === 0 ? result.data : [];
          if (result.code !== 0) {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  private parseStringToJSON(strData) {
    try {
      return JSON.parse(strData);
    } catch (error) {
      return null;
    }
  }

  private _loadDocDataConfiguration(isFormTypeChanged: boolean = false) {
    this._documentService.getDocDataConfiguration(this.userId).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        let dataConfig = this.parseStringToJSON(result.data.config);
        if (dataConfig) {
          // this.generalData = dataConfig.general;
          // this.infoPersonalData = dataConfig.infoPersonal;

          this._shareData.updateInfoGeneralData(dataConfig.general);
          this._shareData.updateInfoPersonalData(dataConfig.infoPersonal);

          this.selectedAdmstrProcedSector = dataConfig?.profileOwner?.admstrProcedSector;
          this.selectedAdmstrProced = dataConfig?.profileOwner?.admstrProced;
          this.selectedDocAssginee = dataConfig?.profileOwner?.docAssignee;
          this.amountDocument = dataConfig?.numberDoc;

          // if (!isFormTypeChanged) {
          //   this.selectedFormType = dataConfig?.formType;
          //   if (this.selectedFormType) {
          //     this._selectedFormTypeSelectboxWSearchComponent.selectedRow(this.selectedFormType);
          //   }
          // }

          this._loadListAdmstrProcedSectors();
        } else {

          this._shareData.updateInfoGeneralData(null);
          this._shareData.updateInfoPersonalData(null);

          this._loadListAdmstrProcedSectors();
        }
      } else {
        this._shareData.updateInfoGeneralData(null);
        this._shareData.updateInfoPersonalData(null);
        
        this._loadListAdmstrProcedSectors();
        if (!this._authService.checkInvalidResponse(result)) this._toastService.warning(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _loadListAdmstrProcedSectors() {
    this._bpService.listAdmstrProcedSectors("").subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listAdmstrProcedSector = result.data;
        if (this.selectedAdmstrProcedSector) {
          this._selectedAdmstrProcedSectorSelectboxWSearchComponent.selectedRow(this.selectedAdmstrProcedSector);
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _loadListAdmstrProcedsByAPSId(admstrProcedSectorId: string) {
    this._bpService.listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listAdmstrProced = result.data;
        //TODO: (1) refactor
        if (this.selectedAdmstrProced) {
          const isAdmstrProcedExist = this.listAdmstrProced.find((item) => item.id === this.selectedAdmstrProced.id);
          if (isAdmstrProcedExist) {
            this._selectedAdmstrProcedSelectboxWSearchComponent.selectedRow(this.selectedAdmstrProced);
          } else {
            this._selectedAdmstrProcedSelectboxWSearchComponent.refresh();
            this.selectedAdmstrProced = null;
          }
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _loadListDocAssginee(admstrProcedId: string) {
    this._documentService.loadListDocAssginee(admstrProcedId).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDocAssginee = result.data;
        this.listDocAssginee = this.listDocAssginee.map(element => {
          element.name = element.firstName + ' ' + element.lastName;
          return element;
        });
        //TODO: (2) refactor
        if (this.selectedDocAssginee) {
          const isDocAssigneeExist = this.listDocAssginee.find((item) => item.id === this.selectedDocAssginee.id);
          if (isDocAssigneeExist) {
            this._selectedDocAssgineeSelectboxWSearchComponent.selectedRow(this.selectedDocAssginee);
          } else {
            this._selectedDocAssgineeSelectboxWSearchComponent.refresh();
            this.selectedDocAssginee = null;
          }
        }
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _createDocDataConfiguration(data) {
    this._documentService.createDocDataConfiguration(data).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        // do something
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _deleteDocDataConfiguration() {
    this._documentService.deleteDocDataConfiguration(this.userId).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._toastService.success("Xóa cấu hình hồ sơ thành công!");
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  private _createListDoc(document) {
    this._documentService.createListDoc(document).subscribe(rs => {
      const result = rs as ApiReturnModel;
      if (result.code == 0) {
        this._toastService.success(result.message);
        // this._resetForm();
      } else {
        if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      }
    }, error => {
      this._toastService.error(error.message);
    })
  }

  //#endregion

  //#region Event

  handleChangeFormType($event) {
    this.selectedFormType = $event.data;
    if (this.selectedFormType.code === this.listFormType[0].code) {
      this._loadDocDataConfiguration(true);
    }
  }

  handleChangeSource($event) {
    this.selectedSource = $event.data;
  }

  handleChangeAPS($event) {
    this.selectedAdmstrProcedSector = $event.data;
    this.listAdmstrProced = [];
    // this.selectedAdmstrProced.id = '';
    this._loadListAdmstrProcedsByAPSId(this.selectedAdmstrProcedSector.id);
    this._loadListDocAssginee(this.selectedAdmstrProcedSector.id);
  }

  handleChangeAP($event) {
    this.selectedAdmstrProced = $event.data;
  }

  handleChangeDocAssginee($event) {
    this.selectedDocAssginee = $event.data;
  }

  handleChangeTab($event) {
    this._activeTab = $event.nextId;
    if (this._activeTab != 'document-handle') {
      this._currentTab = '';
      this._changeUrl();
    }
  }

  isValidateInvalid() {
    if (!this.selectedAdmstrProcedSector) {
      this._toastService.error('Vui lòng chọn Lĩnh vực!');
      return true;
    }

    if (!this.selectedAdmstrProced) {
      this._toastService.error('Vui lòng chọn Thủ tục !');
      return true;
    }

    if (!this.selectedDocAssginee) {
      this._toastService.error('Vui lòng chọn Người tiếp nhận !');
      return true;
    }

    if (!this.amountDocument) {
      this._toastService.error('Vui lòng nhập số lượng hồ sơ !');
      return true;
    }

    if (this._infoGeneralComponent.actionFormGroup.invalid) {
      this._toastService.error('Vui lòng nhập đầy đủ thông tin hồ sơ!');
      return true;
    }

    if (this._infoPersonalComponent.actionFormGroup.invalid) {
      this._toastService.error('Vui lòng nhập đầy đủ thông tin người nộp hồ sơ!');
      return true;
    }

    return false;
  }

  handleSubmit($event) {
    if (this.isValidateInvalid()) return;

    const generalData = this._infoGeneralComponent.getFormData();
    const personalData = this._infoPersonalComponent.getFormData();
    
    const document = {
      amount: this.amountDocument, // số lượng
      prefixReceiptCode: generalData.receiptCode, // prefix
      admstrProced: this.selectedAdmstrProced, // thủ tục
      actType: generalData.actType, // loại hồ sơ
      reprName: personalData.fullName, // người nộp hồ sơ
      orgName: generalData.orgName, // tên tổ chức/người đại diện
      applicantName: generalData.applicantName, // tên doanh nghiệp
      formOfSubm: generalData.formOfSubm, // hình thức nộp hồ sơ
      address: generalData.address, // địa chỉ doanh nghiệp
      phoneNumber: generalData.phoneNumber, // số điện thoại doanh nghiệp
      district: generalData.district, // quận/huyện
      ward: generalData.ward, // phường/xã
      receivedDate: generalData.dateSubmit, //ngày nhận
      returnedDate: generalData.dateReturn, //ngày hẹn trả
      docApplicant: { // thông tin người nộp hs
        fullName: personalData.fullName, // họ tên người nộp hồ sơ
        idDocType: personalData.docType, // loại Giấy tờ tùy thân
        idDocNumber: personalData.docNumber, // số cmnd/ gplx
        idDocIssuedDate: personalData.licensingDate, // ngày cấp
        idDocIssuedBy: personalData.licensingPlace, // nơi cấp
        birthday: personalData.dateOfBirth, // ngày sinh
        gender: personalData.genderType, // giới tính
        phoneNumberMobile: personalData.phoneNumber, // số điện thoại
        email: personalData.email, // email
        addressPermanent: personalData.addressPermanent, // địa chỉ thường trú
        address: personalData.address // địa chỉ tạm trú
      },
      initInfo: { // thông tin gửi/nhận
        assignerId: "trannam@vnpt.vn", // thông tin người gửi
        assigneeId: this.selectedDocAssginee.email // thông tin người nhận
      },
      source: this.selectedSource // nguồn đồng bộ
    };

    const configData = {
      idUser: this.userId,
      config: JSON.stringify({
        "numberDoc": this.amountDocument,
        "formType": this.selectedFormType,
        "profileOwner": {
          "admstrProcedSector": this.selectedAdmstrProcedSector,
          "admstrProced": this.selectedAdmstrProced,
          "docAssignee": this.selectedDocAssginee
        },
        "general": {
          "province": generalData.province,
          "district": generalData.district,
          "ward": generalData.ward,
          "actType": generalData.actType,
          "formOfSubm": generalData.formOfSubm,
          "receiptCode": generalData.receiptCode,
          "phoneNumber": generalData.phoneNumber,
          "orgName": generalData.orgName,
          "applicantName": generalData.applicantName,
          "address": generalData.address
        },
        "infoPersonal": {
          "fullName": personalData.fullName,
          "genderType": personalData.genderType,
          "dateOfBirth": personalData.dateOfBirth,
          "addressPermanent": personalData.addressPermanent,
          "address": personalData.address,
          "phoneNumber": personalData.phoneNumber,
          "email": personalData.email,
          "docType": personalData.docType,
          "docNumber": personalData.docNumber,
          "licensingDate": personalData.licensingDate,
          "licensingPlace": personalData.licensingPlace
        }
      })
    };

    this._createListDoc(document);
    this._createDocDataConfiguration(configData);
  }

  handleReset($event) {
    this._resetForm();
    this._deleteDocDataConfiguration();
  }

  handleBack($event) {
    window.history.back();
  }

  //#endregion

  //#region Method

  private _changeUrl() {
    // const currentUrl = window.location.pathname;
    // const data = [{
    //   key: "currentTab",
    //   value: this._currentTab
    // }] as ChangeURLModel[];
    // this._basicService.replaceUrlParams(currentUrl, data);

    this._basicService.setParamsURL({
      currentTab: this._currentTab
    });
  }

  private _setDefaultData() {
    // this.selectedAdmstrProcedSector = new AdmstrProcedSectorModel;
    // this.selectedAdmstrProced = new AdmstrProcedModel;
    // this.selectedDocAssginee = new DocAssginee;
    this.selectedAdmstrProcedSector = null;
    this.selectedAdmstrProced = null;
    this.selectedDocAssginee = null;
    this.amountDocument = 0;

    // this.selectedAdmstrProcedSector.id = '';
    // this.selectedAdmstrProced.id = '';
    // this.selectedDocAssginee.id = '';
  }

  private _resetForm() {
    this._setDefaultData();
    this._selectedAdmstrProcedSectorSelectboxWSearchComponent.refresh();
    this._selectedAdmstrProcedSelectboxWSearchComponent.refresh();
    this._selectedDocAssgineeSelectboxWSearchComponent.refresh();
    this._infoGeneralComponent.resetFormData();
    this._infoPersonalComponent.resetFormData();
  }

  //#endregion
}
