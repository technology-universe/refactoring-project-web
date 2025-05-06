import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { tap } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ListComponent } from './list/list.component';

@Component({
  selector: 'app-fund',
  templateUrl: './fund.component.html',
  styleUrls: ['./fund.component.scss'],
})
export class FundComponent implements OnInit {
  //#region Input, Output

  @ViewChildren(ListComponent) listComponents: QueryList<ListComponent>;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  objClassCode: string = 'IPM_IndPromotionFund';
  objClass: LayerListModel = new LayerListModel();
  objFields: ObjectFieldModel[] = [];
  fundObjFields = [
    {
      code: 'TotalFund',
      children: [
        { code: 'TC1' },
        {
          code: 'TypicalProductFundingTotal',
          fundObjClassCode: 'IPM_AgriIndProductFund',
          children: [
            { code: 'TradeFairFundingLocal' },
            { code: 'TradeFairLocalIndustryFund' },
            { code: 'TotalSupportedEnterprises' },
            { code: 'TotalBoothSupportNumber' },
            { code: 'TradeFairParticipationFundingLocal' },
            { code: 'TradeFairParticipationFundingNational' },
            { code: 'TotalRuralFacilitiesTradeFairParticipation' },
            { code: 'TotalBoothsTradeFairParticipation' },
            { code: 'ExhibitionRoomFundingLocal' },
            { code: 'ExhibitionRoomFundingNational' },
            { code: 'TotalRuralFacilitiesExhibitionRoom' },
            { code: 'VotingFundingDistrict' },
            { code: 'VotingFundingProvince' },
            { code: 'VotingFundingRegion' },
            { code: 'VotingFundingNational' },
          ],
        },
        {
          code: 'JointVentureFundingTotal',
          fundObjClassCode: 'IPM_AgriIndClusCollabFund',
          children: [
            { code: 'IndClusLocalPlanningSupportFund' },
            { code: 'IndClusNationalPlanningSupportFund' },
            { code: 'NumberOfIndClusPlanningSupport' },
            { code: 'IndClusLocalEnvironmentalSupportFund' },
            { code: 'IndClusNationalEnvironmentalSupportFund' },
            { code: 'NumberOfIndClusEnvironmentalSupport' },
          ],
        },
        {
          code: 'DevHRFundTotal',
          fundObjClassCode: 'IPM_AgriIndDevHRFund',
          children: [
            { code: 'NationalVocationalTrainingFund' },
            { code: 'LocalVocationalTrainingFund' },
            { code: 'VocationalTraineesCount' },
            { code: 'NationalBusinessTrainingFund' },
            { code: 'LocalBusinessTrainingFund' },
            { code: 'BusinessTraineesCount' },
            { code: 'NationalSeminarSupportFund' },
            { code: 'LocalSeminarSupportFund' },
            { code: 'SeminarCount' },
            { code: 'DelegatesCount' },
            { code: 'NationalSurveyTripSupportFund' },
            { code: 'LocalSurveyTripSupportFund' },
            { code: 'SurveyTripCount' },
            { code: 'ParticipantsCount' },
            { code: 'CreatedAt' },
            { code: 'UpdatedAt' },
          ],
        },
        { code: 'TC5' },
        { code: 'TC6' },
        { code: 'TC7' },
        { code: 'TC8' },
        { code: 'TC9' },
      ],
    },
  ];
  showingData: any[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  years: any[] = [];
  selectedYear: any;
  selectedTab: number[] = [];

  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _extendedDataService: ExtendedDataService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const year = new Date().getFullYear() + 1;
    for (let index = 2000; index < year; index++) {
      const name = index.toString();
      this.years.unshift({ id: name, name: name });
    }
    // this.years = this._basicService.getYearsList(false);
    this.selectedYear = this.years?.[0];
    const apis = [
      this._loadObjClass(),
      this._loadObjFields(),
      this._loadExtendedData(),
    ].filter(Boolean);
    this.executeMultipleApi(apis);
  }

  //#endregion

  //#region Event

  handleChangeYear($event) {
    this.executeMultipleApi([this._loadExtendedData()]);
    this.listComponents?.forEach((component) => {
      component?.refreshData(this.selectedYear);
    });
  }

  handleActionSuccess($event) {
    this.executeMultipleApi([this._loadExtendedData()]);
  }

  //#endregion

  //#region Data

  private _loadObjClass() {
    return this._extendedDataService
      .getObjClassByCodeAndSubCode(this.objClassCode, '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objClass = result.data[0];
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadObjFields() {
    return this._extendedDataService
      .getListObjFieldsOfCode(this.objClassCode)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data.filter(
              (item: ObjectFieldModel) => item?.[ObjectFieldShowType.List] && item?.code == "TotalFund"
            );
            //this.mergeFullFundObjField(this.fundObjFields);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadExtendedData(queryParams = {}) {
    return this._extendedDataService
      .getListPagingByQueryParams(
        this.objClassCode ?? '',
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey,
        { ...queryParams, year: this.selectedYear.name }
      )
      .pipe(
        tap(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
              let data = result.data as ListPagingModel;
              const content = data.content?.[0];
              if (!content) {
                this.showingData = [];
                return;
              }
              if (this.showingData?.length > 0) {
                Object.entries(content)?.forEach(([key, value]) => {
                  if (this.showingData?.[0]) this.showingData[0][key] = value;
                });
                return;
              }
              this.showingData = [content];
            } else {
              this.showingData = [];
              if (!this._authService.checkInvalidResponse(result))
                this._toastrService.error(result.message);
            }
          },
          (error) => {
            this.showingData = [];
            this._toastrService.error(error.message);
          }
        )
      );
  }

  //#endregion

  //#region Method

  getFullFundObjField(fundObjField) {
    return this.objFields.find(
      (objField) => fundObjField.code === objField.code
    );
  }

  mergeFullFundObjField(fundObjFields) {
    fundObjFields.forEach((fundObjField) => {
      if (fundObjField.children?.length > 0)
        this.mergeFullFundObjField(fundObjField.children);
      const fullFundObjField = this.getFullFundObjField(fundObjField);
      Object.assign(fundObjField, fullFundObjField);
      if (fundObjField?.children?.every((child) => !child?.children?.length)) {
        const group = this.groupBy(fundObjField.children);
        fundObjField.group = group;
      }
    });
  }

  executeMultipleApi(apis) {
    combineLatest(apis).subscribe(
      (rs) => {
        for (const item of this.showingData) {
          this._basicService.convertViewDataToEditData(item, this.objFields);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  groupBy(array) {
    const result = array?.reduce((total, currentItem) => {
      const prefix = currentItem?.name?.split(' ')?.[0];
      if (isNaN(Number(prefix?.[0]))) return total;
      currentItem.name = currentItem?.name?.replace(prefix, '')?.trim();

      const existedItem = total.find((item) => item.prefix === prefix);
      if (existedItem) existedItem.data.push(currentItem);
      else total.push({ prefix: prefix, data: [currentItem] });
      return total;
    }, []);
    return result;
  }

  cloneObject(obj) {
    return { ...obj };
  }

  getExtra(extra) {
    if(extra != null) return JSON.parse(extra)?.refObjClassCode;
    return null;
  }
  formatValue(value: any, objFieldCode: string): string {
    if (!isNaN(Number(value)) && value !== null && value !== undefined && objFieldCode !== "Year") {
      const formattedValue = new Intl.NumberFormat('vi-VN', { 
        minimumFractionDigits: 0, 
        maximumFractionDigits: 2 
      }).format(Number(value));
  
      return formattedValue.replace(/,00$/, ''); 
    }
    return value; 
  }
  

  //#endregion
}
