import { Component, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormatDatePipe } from '@app/pages/major-handling/shared/services/format-date.pipe';
import { DistrictModel, WardModel } from '@app/shared/models/main.model';
import { ProvinceModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { ActType, formOfSubm } from '@app/pages/major-handling/shared/models/document.model';
import { SharedFormDataDataService } from '@app/pages/major-handling/shared/services/shared-data.service';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';

@Component({
  selector: 'info-general',
  templateUrl: './info-general.component.html',
  styleUrls: ['./info-general.component.scss'],
  providers: [FormatDatePipe]
})
export class InfoGeneralComponent implements OnInit {
  // @Input('generalData') private _generalFormData: any;

  private _defaultFormValue: any;
  private _generalFormData: any;
  private _emptyProvince: ProvinceModel = new ProvinceModel;
  private _emptyDistrict: DistrictModel = new DistrictModel;
  private _emptyWard: WardModel = new WardModel;
  private _emptyActType: ActType = new ActType;
  private _emptyFormOfSubm: formOfSubm = new formOfSubm;

  actionFormGroup: FormGroup;
  listProvince: ProvinceModel[] = [];
  listDistrict: DistrictModel[] = [];
  listWard: WardModel[] = [];
  listActType: ActType[] = [];
  listFormOfSubm: formOfSubm[] = [];

  constructor(
    private _authService: AuthService,
    private _toastService: ToastrService,
    private _administrativeUnitService: AdministrativeUnitService,
    private _documentService: DocumentService,
    private _shareData: SharedFormDataDataService
  ) {
    let shareData$ = this._shareData.getInfoGeneralData().subscribe((data: any) => {
      this._generalFormData = (data) ? data : this._getFormDefaultValue();
      this._loadInitData();
      shareData$.unsubscribe();
    })
  }

  //#region Lifecycle Hook
  // ngOnChanges(changes: SimpleChanges): void {
  //   this._generalFormData = changes._generalFormData.currentValue;
  //   this._loadInitData();
  // }

  ngOnInit(): void {
    this._initActionFormGroup();
  }

  private _getFormDefaultValue() {
    return {
      "province": "",
      "district": "",
      "ward": "",
      "actType": "",
      "formOfSubm": "",
      "receiptCode": "",
      "phoneNumber": "",
      "orgName": "",
      "applicantName": "",
      "address": "",
      "dateSubmit": "",
      "dateReturn": ""
    }
  }

  private _initActionFormGroup() {
    this._emptyProvince.id = "";
    this._emptyDistrict.id = "";
    this._emptyWard.id = "";
    this._emptyActType.id = "";
    this._emptyFormOfSubm.id = "";

    const date = new Date;
    const dateString = this._toDateString(date);

    const returnDate = new Date(date.setDate(date.getDate() + 10));
    const returnDateString = this._toDateString(returnDate);

    this.actionFormGroup = new FormGroup({
      province: new FormControl({ value: this._emptyProvince.id, disabled: false }, [Validators.required]),
      district: new FormControl({ value: this._emptyDistrict.id, disabled: false }, [Validators.required]),
      ward: new FormControl({ value: this._emptyWard.id, disabled: false }, [Validators.required]),
      actType: new FormControl({ value: this._emptyActType.id, disabled: false }, [Validators.required]),
      formOfSubm: new FormControl({ value: this._emptyFormOfSubm.id, disabled: false }, [Validators.required]),
      receiptCode: new FormControl({ value: '', disabled: false }, [Validators.required]),
      phoneNumber: new FormControl({ value: '', disabled: false }, [Validators.required]),
      orgName: new FormControl({ value: '', disabled: false }, [Validators.required]),
      applicantName: new FormControl({ value: '', disabled: false }, [Validators.required]),
      address: new FormControl({ value: '', disabled: false }, [Validators.required]),
      dateSubmit: new FormControl({ value: dateString, disabled: false }, [Validators.required]),
      dateReturn: new FormControl({ value: returnDateString, disabled: false }, [Validators.required]),
    });

    this._defaultFormValue = this.actionFormGroup.value;
  }

  private _loadInitData() {
    this.actionFormGroup.get('receiptCode').setValue(this._generalFormData.receiptCode);
    this.actionFormGroup.get('phoneNumber').setValue(this._generalFormData.phoneNumber);
    this.actionFormGroup.get('orgName').setValue(this._generalFormData.orgName);
    this.actionFormGroup.get('applicantName').setValue(this._generalFormData.applicantName);
    this.actionFormGroup.get('address').setValue(this._generalFormData.address);

    this._loadListProvince();
    this._loadListObjType();
    this._loadListFormOfSubm();
  }

  //#endregion

  //#region Data
  private _handleResponseData = (data) => {
    const result = data as ApiReturnModel;
    if (result.code === 0) {
      return result.data;
    }
    else {
      if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
      return null;
    }
  };

  private _loadListProvince() {
    this._administrativeUnitService.getProvince('name', 'asc', '')
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        let provinceData = data as Array<ProvinceModel>;
        this.listProvince = provinceData;

        // select province-value
        const selectedProvince = provinceData.find(element => element.code === environment.PROVINCE_CODE);
        this.actionFormGroup.get('province').setValue(selectedProvince);
        
        this._loadListDistrict(selectedProvince.code);

      }, error => {
        this._toastService.error(error.message);
      });
  }

  private _loadListDistrict(provinceCode: string, isClicked: boolean = false) {
    if (!provinceCode) return;
    this._administrativeUnitService.getDistrictWithProviceCode(provinceCode, 'name', 'asc', '')
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        this.listDistrict = data as Array<DistrictModel>;

        // should use Pipe in RxJS
        const districtCode = this._generalFormData.district.code;
        if (!isClicked) {
          if (districtCode !== '') {
            this.actionFormGroup.get('district').setValue(this._generalFormData.district);
          }
          this._loadListWard(districtCode);
        } else {
          this.listWard = [];
        }

      }, error => {
        this._toastService.error(error.message);
      });
  }

  private _loadListWard(districtCode: string, isClicked: boolean = false) {
    if (!districtCode) return;
    this._administrativeUnitService.getWardWithDistrictCode(districtCode, 'name', 'asc', '')
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        this.listWard = data as Array<WardModel>;

        if (!isClicked) {
          const selectedWard = this._generalFormData.ward.code;
          if (selectedWard !== '') {
            this.actionFormGroup.get('ward').setValue(this._generalFormData.ward);
          }
        }

      }, error => {
        this._toastService.error(error.message);
      });
  }

  private _loadListWardV2(provinceId: string, isClicked: boolean = false) {
    if (!provinceId) return;
    this._administrativeUnitService.getWardByProvinceId(provinceId, 'name', 'asc', '')
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        this.listWard = data as Array<WardModel>;

        if (!isClicked) {
          const selectedWard = this._generalFormData.ward.code;
          if (selectedWard !== '') {
            this.actionFormGroup.get('ward').setValue(this._generalFormData.ward);
          }
        }

      }, error => {
        this._toastService.error(error.message);
      });
  }

  private _loadListFormOfSubm() {
    this._documentService.getFormOfSubm()
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        this.listFormOfSubm = data as Array<formOfSubm>;

        this.actionFormGroup.get('formOfSubm').setValue(this._generalFormData.formOfSubm);
        
      }, error => {
        this._toastService.error(error.message);
      })
  }

  private _loadListObjType() {
    this._documentService.getListObjType()
      .pipe(map(this._handleResponseData))
      .subscribe(data => {
        this.listActType = data as Array<ActType>;

        this.actionFormGroup.get('actType').setValue(this._generalFormData.actType);
      }, error => {
        this._toastService.error(error.message);
      });
  }

  //#endregion

  //#region Event

  handleChangeProvince($event) {
    const data = $event.data as ProvinceModel;
    this.actionFormGroup.get('province').setValue(data);
    this.actionFormGroup.get('district').setValue(this._emptyDistrict);
    this.actionFormGroup.get('ward').setValue(this._emptyWard);
    this._loadListWardV2(data?.id, true);
    // this._loadListDistrict(data?.code, true);
  }

  handleChangeDistrict($event) {
    const data = $event.data as DistrictModel;
    this.actionFormGroup.get('district').setValue(data);
    this.actionFormGroup.get('ward').setValue(this._emptyWard);
    this._loadListWard(data?.code, true);
  }

  handleChangeWard($event) {
    const data = $event.data as WardModel;
    this.actionFormGroup.get('ward').setValue(data);
  }

  handleChangeActType($event) {
    const data = $event.data as ActType;
    this.actionFormGroup.get('actType').setValue(data);
  }

  handleChangeFormOfSubm($event) {
    const data = $event.data as formOfSubm;
    this.actionFormGroup.get('formOfSubm').setValue(data);
  }

  //#endregion

  //#region Method

  private _toDateString(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = date.getMonth() + 1;
    const dd = date.getDate();
    const dateString = [yyyy, (mm > 9 ? '' : '0') + mm, (dd > 9 ? '' : '0') + dd].join('-');
    return dateString;
  }

  getFormData(): any {
    const data = this.actionFormGroup.getRawValue();
    return data;
  }

  resetFormData(): any {
    this.actionFormGroup.reset(this._defaultFormValue);
  }

  //#endregion

}