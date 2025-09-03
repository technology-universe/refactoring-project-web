import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import {
  department,
  formOfSubm,
} from '@app/pages/major-handling/shared/models/document.model';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { TranslateService } from '@ngx-translate/core';
import { isHGI } from '@app/core/lib/check-province-code';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';

@Component({
  selector: 'search-box',
  templateUrl: './search-box.component.html',
  styleUrls: ['./search-box.component.scss'],
})
export class SearchBoxDocumentComponent implements OnInit {
  isHGI = isHGI;
  actionFormGroup: FormGroup;
  districtName: any[] = [];
  wardNames: any[] = [];
  department: department[] = [];
  selectionDistrict: string = '';
  selectionWard: string = null;
  selectionDepartmant: string;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  actTypeCode: any[] = [];
  admProcedSector: any[] = [];
  formOfSubm: formOfSubm[] = [];
  selectionEconomic: string = '';
  isHidden: boolean;
  selectionAdmstrProced: string = '';
  admstrProced: any[] = [];
  validAll: boolean = false;
  validFrom = {
    require: false,
    format: false,
  };
  validTo = {
    require: false,
    format: false,
  };

  @Output() submitDataOut = new EventEmitter<object>();

  selectboxTitle: string = 'search-widget-selectbox_title-department';

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private documentService: DocumentService,
    public translate: TranslateService,
    private administrativeUnitService: AdministrativeUnitService,
    private paramService: ParamService
  ) {
    this.actionFormGroup = new FormGroup({
      unit: new FormControl({ value: 'Sở công thương', disabled: true }),
      sectors: new FormControl(''),
      type: new FormControl(''),
      deparmant: new FormControl(''),
      receiptNumber: new FormControl(''),
      fromDate: new FormControl(''),
      district: new FormControl(''),
      ward: new FormControl(''),
      namePersonSubmit: new FormControl(''),
      organization: new FormControl(''),
      typeSubmit: new FormControl(''),
      toDate: new FormControl(''),
      admstrProced: new FormControl(''),
    });
  }

  ngOnInit(): void {
    // this.loadListDistrict();
    this.loadWards();
    this.getListDepartment();
    this.getListObjType();
    this.getListAdmPrcedSector();
    this.getListFormOfSub();
  }
  ngDoCheck() {
    let form = this.actionFormGroup.value;

    if (moment(form.fromDate, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = false;
    }

    if (moment(form.toDate, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = false;
    }
    if (
      (form.fromDate == '' && form.toDate == '') ||
      (form.fromDate != '' && form.toDate != '')
    ) {
      this.validTo.require = false;
      this.validFrom.require = false;
    }
    if (form.fromDate <= form.toDate) {
      this.validAll = false;
    }
  }
  onModelChangeForm($event) {
    if (
      $event instanceof KeyboardEvent &&
      $event.key === 'Tab' &&
      !this.fromDate?.value
    )
      return;

    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
    if ($event == '') {
      this.validFrom.format = false;
    }
  }
  onModelChangeTo($event) {
    if (
      $event instanceof KeyboardEvent &&
      $event.key === 'Tab' &&
      !this.toDate?.value
    )
      return;

    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
    if ($event == '') {
      this.validTo.format = false;
    }
  }
  onBlurFromDate($event) {
    if (!this.fromDate?.value) {
      $event.target.value = undefined;
      this.validFrom.format = false;
    }
  }
  onBlurToDate($event) {
    if (!this.toDate?.value) {
      $event.target.value = undefined;
      this.validTo.format = false;
    }
  }
  get unit() {
    return this.actionFormGroup.get('unit');
  }
  get sectors() {
    return this.actionFormGroup.get('sectors');
  }
  get type() {
    return this.actionFormGroup.get('type');
  }
  get organization() {
    return this.actionFormGroup.get('organization');
  }
  get toDate() {
    return this.actionFormGroup.get('toDate');
  }
  get typeSubmit() {
    return this.actionFormGroup.get('typeSubmit');
  }

  get receiptNumber() {
    return this.actionFormGroup.get('receiptNumber');
  }
  get fromDate() {
    return this.actionFormGroup.get('fromDate');
  }
  get district() {
    return this.actionFormGroup.get('district');
  }
  get ward() {
    return this.actionFormGroup.get('ward');
  }
  get namePersonSubmit() {
    return this.actionFormGroup.get('namePersonSubmit');
  }
  getListObjType() {
    this.documentService.getListObjType().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.actTypeCode = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  getListFormOfSub() {
    this.documentService.getFormOfSubm().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.formOfSubm = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  clickLink() {
    let form = this.actionFormGroup.value;
    if (form.fromDate != '' && form.toDate == '') {
      this.validTo.require = true;
      return;
    }
    if (form.fromDate == '' && form.toDate != '') {
      this.validFrom.require = true;
      return;
    }
    if (form.fromDate != '' && form.toDate != '') {
      if (!moment(form.fromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return;
      }
      if (!moment(form.toDate, 'YYYY-MM-DD', true).isValid()) {
        this.validTo.format = true;
        return;
      }
      if (form.fromDate > form.toDate) {
        this.validAll = true;
        return;
      }
    }
    // form.deparmant = this.selectionDepartmant;
    this.submitDataOut.emit(form);
  }
  getListDepartment() {
    this.documentService.getListDepartment().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          // let dataNull = {
          //   name: "--- Chọn phòng ban ---",
          //   code: ""
          // }
          // newArr.unshift(dataNull);
          this.department = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  loadListDistrict() {
    this.documentService.getListDistrict('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.districtName = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  onChangeDistrict($event) {
    this.selectionDistrict = $event?.data?.code;
    this.actionFormGroup.controls.district.setValue($event?.data?.code);
    this.selectionWard = null;
    this.wardNames = [];
    if (this.selectionDistrict == 'null') {
      this.selectionDistrict = null;
    }
    if (this.selectionDistrict != null && this.selectionDistrict != '') {
      this.documentService
        .getListWardOfDistrictCode(this.selectionDistrict)
        .subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this.wardNames = result.data;
            } else {
              if (!this.authService.checkInvalidResponse(result))
                this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
    }
  }

  loadWards() {
    const boundaryParams = CacheAll.getCookie(CacheConst.BOUNDARY_PARAMS);
    if (!boundaryParams || boundaryParams == '') {
      this.toast.error('Không tìm thấy thông số cấu hình ranh giới!');
      return;
    }
    const value = JSON.parse(boundaryParams);
    const provinceId = value.provinceId;
    if (!provinceId) {
      this.toast.error('Không tìm thấy thông số cấu hình ranh giới!');
      return;
    }
    this.administrativeUnitService.getWardByProvinceId(provinceId, 'name', 'asc', '')
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.wardNames = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      });
    // const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    // this.paramService
    //   .getByCondition({
    //     code: 'THAMSO_RANHGIOI',
    //     catParameterCode: 'THAMSO_RANHGIOI',
    //     domainId: domainId,
    //   })
    //   .subscribe((res: ApiReturnModel) => {
    //     if (res.code !== 0) return;
    //     const data = res.data as ParamModel;
    //     const value = JSON.parse(data.value);
    //     const provinceId = value.provinceId;
    //     this.administrativeUnitService
    //       .getWardByProvinceId(provinceId, 'name', 'asc', '')
    //       .subscribe((rs) => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //           this.wardNames = result.data;
    //         } else {
    //           if (!this.authService.checkInvalidResponse(result))
    //             this.toast.error(result.message);
    //         }
    //       });
    //   });
  }

  getListAdmPrcedSector() {
    this.documentService.getListAdmProcedSector().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admProcedSector = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  onChangeWard($event) {
    this.selectionWard = $event?.data?.code;
    this.actionFormGroup.controls.ward.setValue($event?.data?.code);
    if (this.selectionWard == 'null') {
      this.selectionWard = null;
    }
  }

  onChangeDepartment($event) {
    // this.selectionDepartmant = $event.data.code;
    this.actionFormGroup.controls.deparmant.setValue($event?.data?.code);
  }

  onChangeLicense($event) {
    // this.selectionDepartmant = $event.data.code;
    this.actionFormGroup.controls.type.setValue($event?.data?.code);
  }

  onChangeSubmitType($event) {
    // this.selectionDepartmant = $event.data.code;
    this.actionFormGroup.controls.typeSubmit.setValue($event?.data?.code);
  }

  selectEconomic($event) {
    this.selectionEconomic = $event?.id;
    this.actionFormGroup.controls.sectors.setValue($event?.id);
    this.selectionAdmstrProced = null;
    this.actionFormGroup.controls.admstrProced.reset();
    this.admstrProced = [];
    if (this.selectionEconomic != '') {
      this.getAdmstrProced(this.selectionEconomic);
    }
  }

  selectAdmstrProced($event) {
    this.selectionAdmstrProced = $event?.data?.code;
    this.actionFormGroup.controls.admstrProced.setValue($event?.data?.code);
  }

  getAdmstrProced(admstrProcedSectorId) {
    this.documentService.getAdmstrProced(admstrProcedSectorId).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.admstrProced = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  truncate(str, n) {
    return str.length > n ? str.substr(0, n - 1) + '...' : str;
  }

  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.clickLink();
    }
  }
}
