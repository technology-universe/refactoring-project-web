import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { FilterComponent } from './filter/filter.component';
import {
  BPCertModel,
  FilterLicenseHistoryModel,
} from '@app/pages/major-handling/shared/models/certificate.model';
import { CertificateService } from '@app/pages/major-handling/shared/services/certificate.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-license-history',
  templateUrl: './license-history.component.html',
  styleUrls: ['./license-history.component.scss'],
})
export class LicenseHistoryComponent implements OnInit {
  //#region Binding

  @ViewChild(FilterComponent) _filterComp: FilterComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'PBCertLog';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listCerts: BPCertModel[] = [];
  totalCerts: number = 0;
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  isShowFilter: boolean = false;
  filterData: FilterLicenseHistoryModel = {
    business: '',
    department: '',
    objClass: '',
    actType: '',
    admstrProced: '',
    certTypeCode: ''
  };

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private toast: ToastrService,
    private certService: CertificateService,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    private basicService: BasicService,
    private mainService: MainService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
      this.filterData.business = data.businessCode ? data.businessCode : '';
      this.filterData.department = data.departmentCode
        ? data.departmentCode
        : '';
      this.filterData.objClass = data.objClassCode ? data.objClassCode : '';
      this.filterData.actType = data.actTypeCode ? data.actTypeCode : '';
      this.filterData.certTypeCode = data.certTypeCode ? data.certTypeCode : '';
      this.filterData.admstrProced = data.admstrProceedId
        ? data.admstrProceedId
        : '';
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.filterData
    );
    this._loadObjFields();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    
    this.page = $event as number;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.filterData
    );
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.filterData
    );
  }

  handleGoToDetailPage($event, data: BPCertModel) {
    this.routerService.navigate(
      [`data-management/certificate-log/detail`, data.id],
      { queryParams: {} }
    );
  }

  handleFilter($event) {
    
    this.filterData = $event;
    this.filterData.certTypeCode = $event.certType
    this.page = 1;
    this._loadData(
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey,
      this.filterData
    );
    // Initialize filterData with default values
    this.filterData = {
      business: '',
      department: '',
      objClass: '',
      actType: '',
      admstrProced: '',
      certTypeCode: ''
    };
  }

  handleToggleFilter() {
    this.isShowFilter = !this.isShowFilter;
    if (this.isShowFilter) this._filterComp.show(this.filterData);
    else this._filterComp.hide();
  }

  //#endregion

  //#region Remote

  private _loadData(
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string,
    filter: FilterLicenseHistoryModel
  ) {
    this.isShowLoading = true;
    this.certService
      .getListPagingLicenseHistory(page, sort, sortBy, searchKey, filter)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.listCerts = data.content;
            this.totalCerts = data.totalElements;
            this.changeUrl();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this.toast.error(error.message);
        }
      );
  }

  private _loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.List]
          );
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

  //#endregion

  //#region Operator

  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      businessCode: this.filterData.business,
      departmentCode: this.filterData.department,
      objClassCode: this.filterData.objClass,
      actTypeCode: this.filterData.actType,
      admstrProceedId: this.filterData.admstrProced,
      certTypeCode: this.filterData.certTypeCode
    });
  }

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  renderDisplayValue(objField, data) {
    const objFieldCode = objField.code.toLowerFirstLetter();
    const item = data?.[objFieldCode];
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return item?.name;
    }

    return this.basicService.formatDisplayValue(dataType, item);
  }

  //#endregion
}
