import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { dataCreateApi, layer } from '../../shared/sharemodles/models';
import * as _moment from 'moment';
import { ReportService } from '../../shared/services/report.service';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ApiReturnModel, DateTimeModel } from '@shared/models/global.model';
import { ReportSaveModalComponent } from '../report-save-modal/report-save-modal.component';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ToastrService } from 'ngx-toastr';

import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import {
  NgbDateParserFormatter,
  NgbDateStruct,
} from '@ng-bootstrap/ng-bootstrap';
import { Injectable } from '@angular/core';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import {
  LayerGroupModel,
  LayerListModel,
} from '@app/shared/models/layerlist.model';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { StatusType } from '@app/shared/enums/status.type.enum';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { CacheAll } from '@app/core/lib/cache';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';
import { CookieService } from 'ngx-cookie-service';

const moment = _moment;
function padNumber(value: number | null) {
  if (!isNaN(value) && value !== null) {
    return `${value}`.slice(-4);
  } else {
    return '';
  }
}

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
  parse(value: string): NgbDateStruct | null {
    if (value) {
      const dateParts = value.trim().split('-');

      let dateObj: NgbDateStruct = {
        day: <any>null,
        month: <any>null,
        year: <any>null,
      };
      const dateLabels = Object.keys(dateObj);

      dateParts.forEach((datePart, idx) => {
        dateObj[dateLabels[idx]] = parseInt(datePart, 10) || <any>null;
      });
      return dateObj;
    }
    return null;
  }

  format(date: NgbDateStruct | null): string {
    return date
      ? `${padNumber(date.day)}/${padNumber(date.month)}/${padNumber(
          date.year
        )}`
      : '';
  }
}

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Input, Output

  @Output() onClose = new EventEmitter<object>();
  @ViewChild(ReportSaveModalComponent) saveReportModal;
  @ViewChild(SelectboxWSearchComponent) _selectbox;
  @ViewChildren(SelectboxWSearchComponent)
  _listSelectBox: SelectboxWSearchComponent[];

  //#endregion

  //#region Constant

  readonly SELECTBOX_TITLE: string = 'search-widget-selectbox_title';
  readonly LIST_DATE_TYPE: any[];
  readonly YEARS = Array.from(
    { length: new Date().getFullYear() - 1979 },
    (_, i) => ({
      code: (new Date().getFullYear() - i).toString(),
      name: (new Date().getFullYear() - i).toString(),
    })
  );
  readonly MONTHS_OF_YEAR = Array(12)
    .fill(null)
    .map((_, i) => ({ code: (i + 1).toString(), name: (i + 1).toString() }));
  readonly QUARTERS_OF_YEAR = Array(4)
    .fill(null)
    .map((_, i) => ({ code: (i + 1).toString(), name: (i + 1).toString() }));
  readonly ALL_ITEM = {
    code: 'all',
    value: 'all',
    name: 'Tất cả',
  };

  //#endregion

  //#region Variable
  provinceId: string = '';
  formatdate = 'DD/MM/YYYY';
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  actionFormGroup: FormGroup;
  // listDistrict: any;
  listWard: any;
  listLayer: LayerListModel[];
  selectedLayerFields: ObjectFieldModel[];
  selectedLayerDateTimeFields: ObjectFieldModel[];
  data: dataCreateApi;

  selected: any;

  dataStatistic: any = null;
  layerGroupData: LayerGroupModel[] = [];
  listCriterion: any = [];
  selectionLayer: LayerListModel;
  selectionDataId: string = null;
  selectionDataSub: string = null;
  selectionCriterionId: string = null;
  selectionColumnDateCode: string = null;
  statisticByTimeId: string = null;
  selectionFromDate: string = null;
  selectionToDate: string = null;
  selectionMonth: number = null;
  selectionQuarter: number = null;
  selectionYear: number = null;
  // selectionDistrict: string = null;
  selectionWard: string = null;

  serkey: string = '';
  timeSatistic: any;
  areaSatistic: any;
  critrrionSatistic: any;
  showOrHiden: boolean;

  validAll: boolean = false;
  validFrom = {
    require: false,
    format: false,
  };
  validTo = {
    require: false,
    format: false,
  };
  showZone: boolean = true;

  isHiddenEditorWidget: boolean = true;

  //#endregion

  //#region Constructor

  constructor(
    private _paramService: ParamService,
    private statistictService: ReportService,
    public activatedRoute: ActivatedRoute,
    public routerService: Router,
    public translate: TranslateService,
    public baseService: BasicService,
    public LayerListService: LayerListService,
    public toast: ToastrService,
    private authService: AuthService,
    private _dynamicByAreaService: DynamicByAreaService,
    private _cookieService: CookieService
  ) {
    this.LIST_DATE_TYPE = [
      {
        code: 'Date2Date',
        name: translate.instant('statistic-range_by_time-d2d'),
      },
      {
        code: 'Month',
        name: translate.instant('statistic-range_by_time-month'),
      },
      {
        code: 'Quarter',
        name: translate.instant('statistic-range_by_time-quarter'),
      },
      { code: 'Year', name: translate.instant('statistic-range_by_time-year') },
    ];
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.showOrHiden = false;
    this._loadListLayer();
    this._getParamByCondition();
    // this._loadDataByGroup();
    // this.loadListDistrict();
    this.dataStatistic = null;
  }

  ngDoCheck() {
    if (moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = false;
    }

    if (moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = false;
    }
    if (this.selectionFromDate != null && this.selectionFromDate != '') {
      this.validFrom.require = false;
    }
    if (this.selectionToDate != null && this.selectionToDate != '') {
      this.validTo.require = false;
    }
    if (this.selectionFromDate <= this.selectionToDate) {
      this.validAll = false;
    }
  }

  //#endregion

  //#region Data

  private _getParamByCondition() {
    const provinceId = this._cookieService.get(CacheConst.PROVINCE_ID);
    if (provinceId && provinceId != '') {
      this.provinceId = provinceId;
      this._getListWardByProvinceId();
      return;
    }
    const domainId = this._cookieService.get(CacheConst.DOMAIN_ID);
    this._paramService
      .getByCondition({
        code: 'THAMSO_RANHGIOI',
        catParameterCode: 'THAMSO_RANHGIOI',
        domainId: domainId,
      })
      .subscribe((res: ApiReturnModel) => {
        if (res.code !== 0) return;
        const data = res.data as ParamModel;
        const value = JSON.parse(data.value);
        this.provinceId = value.provinceId;
        this._getListWardByProvinceId();
      });
  }

  private _loadListLayer() {
    this.statistictService.getListAllowStatistic("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayer = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  // private _loadDataByGroup() {
  //   const sortBy = 'seqNum';
  //   const sortOrder = 'asc';
  //   const code = '';
  //   const subCode = '';
  //   const modelType = ModelType.Static;

  //   this._dynamicByAreaService
  //     .getListObjectClassByGroup(
  //       sortBy,
  //       sortOrder,
  //       code,
  //       subCode,
  //       '',
  //       modelType
  //     )
  //     .subscribe(
  //       (rs) => {
  //         const result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.layerGroupData = result.data as LayerGroupModel[];
  //           this.layerGroupData.sort((g1, g2) =>
  //             g1.seqNum > g2.seqNum ? 1 : g1.seqNum < g2.seqNum ? -1 : 0
  //           );
  //           this.layerGroupData = this.layerGroupData.filter(
  //             (layerGroup) =>
  //               layerGroup.show === undefined || layerGroup.show === '1'
  //           );
  //           for (const group of this.layerGroupData) {
  //             // group.children = group.children.filter(
  //             //   (layer) => layer?.status?.code === StatusType.Show
  //             // );
  //             group.children.sort((g1, g2) =>
  //               g1.seqNumInGroup > g2.seqNumInGroup
  //                 ? 1
  //                 : g1.seqNumInGroup < g2.seqNumInGroup
  //                 ? -1
  //                 : 0
  //             );
  //           }
  //           const layers = [].concat.apply(
  //             [],
  //             this.layerGroupData.map((group) => group.children)
  //           );
  //           this._getListLayer(layers);
  //         } else {
  //           if (!this.authService.checkInvalidResponse(result))
  //             this.toast.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this.toast.error(error.message);
  //       }
  //     );
  // }

  private _getListLayer(layers: LayerListModel[]) {
    this.listLayer = layers.filter(
      (layer) => layer?.tableStatus?.code === TableStatus.CreatedAndUpdated
      // && layer?.status?.code === StatusType.Show
    );
  }

  // loadListLayer() {
  //   this.statistictService.getList('').subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.listLayer = result.data;
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  // loadListDistrict() {
  //   this.statistictService.getListDistrict('').subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.listDistrict = result.data;
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  callApi(data) {
    const modelType = this.selectionLayer.type;
    const api =
      modelType === ModelType.Dynamic
        ? this._dynamicByAreaService.statistic(data)
        : this.statistictService.createReportCtrol(data);
    api.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.data = data;

          this.dataStatistic = {
            dataStatistic: result.data,
            dataAPI: data,
            objClass: this.selectionLayer,
          };
          this.toast.success(this.translate.instant('statistic_success'));
          this.showOrHiden = true;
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

  getListCriterion(code, subCode) {
    let urlExtend = `&level=1`;
    this.statistictService.getListCriterion(code, subCode, urlExtend).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listCriterion = result.data;
          if (code === 'ChemicalEnt') {
            const criterion = {
              allowShare: 1,
              allowStatistic: 1,
              apiURL: '{CatApiURL}/ObjType/byObjClass/ChemicalProperties',
              appliedFields: null,
              code: 'Chemistry',
              codeOnDb: 'Chemistry',
              componentUI: 'Combobox(MultiChoice)',
              createdAt: null,
              dataType: 'List<ObjType>',
              id: '3eb8f160-7faf-4777-9da9-081a6cd99c9d',
              name: 'Danh mục hóa chất',
              nameEn: 'Chemical List',
              objClassCode: 'ChemicalEnt',
              objClassSubCode: null,
              updatedAt: null,
            };
            this.listCriterion.unshift(criterion);
          }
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

  private _getLayerFields(layerCode, layerSubCode) {
    this.selectedLayerFields = [];
    this.LayerListService.getLayerFields(layerCode, layerSubCode).subscribe(
      (response) => {
        const result = response as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerFields = result.data as ObjectFieldModel[];
          this.selectedLayerDateTimeFields = this.getDateTimeField();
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

  // private _getListWardOfDistrictCode() {
  //   this.statistictService
  //     .getListWardOfDistrictCode(this.selectionDistrict)
  //     .subscribe(
  //       (rs) => {
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.listWard = result.data;
  //         } else {
  //           if (!this.authService.checkInvalidResponse(result))
  //             this.toast.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this.toast.error(error.message);
  //       }
  //     );
  // }

  private _getListWardByProvinceId() {
    if (!this.provinceId || this.provinceId == '') return;
    this.statistictService
      .getListWardByProvinceId(this.provinceId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWard = result.data;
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

  private _saveStatistic(data) {
    this.statistictService.saveReportCtrol(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('statistic_save_report_success')
          );
          this.saveReportModal.close();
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

  //#region Event

  handleModelChangeForm($event) {
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validFrom.format = true;
    }
  }

  handleModelChangeTo($event) {
    if (!moment($event, 'YYYY-MM-DD', true).isValid()) {
      this.validTo.format = true;
    }
  }

  handleSaveStatistic(e) {
    let name = e.trim();
    name = name.replace(/\s+/g, ' ');
    let data = {
      name: name,
      data: this.data,
    };
    this._saveStatistic(data);
  }

  handleChangeRangeByTime($event) {
    this.statisticByTimeId = $event?.data?.code;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
  }

  handleSelectLayer($event) {
    this.selectionLayer = $event.data;
    this.selectionDataId = $event.data.code;
    this.selectionDataSub = $event.data.subCode;
    this.showZone = true;
    if (
      this.selectionDataId == 'FairsEventsTradePromoDomestic' ||
      this.selectionDataId == 'FairsEventsTradePromoForeign' ||
      this.selectionDataId == 'EnterprisesDPI'
    ) {
      this.showZone = false;
    }

    this.statisticByTimeId = null;
    // this.selectionDistrict = null;
    this.selectionWard = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.selectionCriterionId = null;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.data = null;
    this.dataStatistic = null;
    this.showOrHiden = false;
    this.selectedLayerFields = null;
    this.selectedLayerDateTimeFields = null;
    this.selectionColumnDateCode = null;
    if (this.selectionDataSub == '') {
      this.selectionDataSub = null;
      this.getListCriterion(this.selectionDataId, '');
      this._getLayerFields(this.selectionDataId, '');
      return;
    }
    if (this.selectionDataSub != '') {
      this.getListCriterion(this.selectionDataId, this.selectionDataSub);
      this._getLayerFields(this.selectionDataId, this.selectionDataSub);
    }
  }

  handleSelectDateTimeField($event) {
    this.selectionColumnDateCode = $event?.data?.code;
  }

  handleChangeCriterion($event) {
    this.selectionCriterionId = $event?.data?.code;
  }

  handleChangeMonth($event) {
    this.selectionMonth = $event?.data?.code;
  }

  handleChangeYear($event) {
    this.selectionYear = $event?.data?.code;
  }

  handleChangeQuarter($event) {
    this.selectionQuarter = $event?.data?.code;
  }

  // handleChangeDistrict($event) {
  //   this.selectionDistrict = $event?.data?.code;
  //   this.selectionWard = this.ALL_ITEM.code;
  //   this.listWard = [];
  //   if (!this.selectionDistrict) return;
  //   this._getListWardOfDistrictCode();
  // }

  handleChangeWard($event) {
    this.selectionWard = $event?.data?.code;
  }

  handleStatistic() {
    if (this.statisticByTimeId == 'Date2Date') {
      if (!moment(this.selectionFromDate, 'YYYY-MM-DD', true).isValid()) {
        this.validFrom.format = true;
        return;
      }
      if (!moment(this.selectionToDate, 'YYYY-MM-DD', true).isValid()) {
        this.validTo.format = true;
        return;
      }
      if (this.selectionFromDate == null || this.selectionFromDate == '') {
        this.validFrom.require = true;
        return;
      }
      if (this.selectionToDate == null || this.selectionToDate == '') {
        this.validTo.require = true;
        return;
      }
      if (this.selectionFromDate > this.selectionToDate) {
        this.validAll = true;
        return;
      }
    }
    this.check();
    this.checkCriterion();
    const data = {
      objClassCode: this.selectionDataId,
      objClassSubCode: this.selectionDataSub,
      timeType: this.statisticByTimeId,
      year: this.selectionYear,
      quarter: this.selectionQuarter,
      month: this.selectionMonth,
      fromDate: this.selectionFromDate,
      toDate: this.selectionToDate,
      provinceId: this.provinceId,
      // districtCode: this.selectionDistrict,
      wardCode: this.selectionWard,
      criteriaCode: this.selectionCriterionId,
      ColumnDate: this.selectionColumnDateCode,
    };
    if (this.selectionCriterionId === 'Chemistry') {
      data['criteriaExtra'] = {
        objClassCode: 'ChemicalDanger',
        criteriaCode: 'Cas',
      };
    }

    this.callApi(data);
  }

  handleResetStatistic() {
    this.resetStatistic();
  }

  //#endregion

  //#region Method

  openSaveStatisticModal() {
    this.saveReportModal.open();
  }

  viewListSavingStatistic() {
    this.routerService.navigate(['statistic/data-dynamic/list']);
    this.resetStatistic();
  }

  check() {
    if (this.statisticByTimeId == 'null') {
      this.statisticByTimeId = null;
    }
    if (this.statisticByTimeId == 'Year' && this.selectionYear == null) {
      this.selectionYear = 0;
    }
    if (this.statisticByTimeId == 'Quarter' && this.selectionQuarter == null) {
      this.selectionQuarter = 0;
    }
    if (this.statisticByTimeId == 'Month' && this.selectionMonth == null) {
      this.selectionMonth = 0;
    }
  }

  checkCriterion() {
    if (this.selectionCriterionId == null) {
      this.critrrionSatistic = null;
    } else {
      this.critrrionSatistic = {
        fieldCode: this.selectionCriterionId,
        fieldValue: null,
      };
    }
  }

  isDisabledTime() {
    return !this.selectionDataId || !this.selectionColumnDateCode;
  }

  isDisabledZone() {
    if (this.selectionDataId != null) {
      return false;
    }
    return true;
  }

  isDisabledStatisticBtn() {
    return !this.selectionDataId;
  }

  open() {
    this._selectbox.refresh();
    this.refreshSelectBox();
    this.isHiddenEditorWidget = false;
  }

  resetStatistic() {
    this.showOrHiden = false;
    this.validFrom.format = false;
    this.validTo.format = false;
    this.validAll = false;
    this.statisticByTimeId = null;
    // this.selectionDistrict = null;
    this.selectionWard = null;
    this.selectionQuarter = null;
    this.selectionFromDate = null;
    this.selectionToDate = null;
    this.selectionYear = null;
    this.selectionMonth = null;
    this.selectionCriterionId = null;
    this._selectbox.refresh();
    this.refreshSelectBox();
    this.selectionDataId = null;
    this.dataStatistic = null;
    this.selectedLayerFields = [];
    this.selectedLayerDateTimeFields = [];
    this.selectionColumnDateCode = null;
  }

  // hasDistrictField() {
  //   return this.selectedLayerFields?.some(
  //     (field) => field.dataType?.toLocaleLowerCase() === 'district'
  //   );
  // }

  hasDateTimeField() {
    return this.selectedLayerFields?.some((field) =>
      ['datetime', 'date', 'time'].includes(field.dataType?.toLocaleLowerCase())
    );
  }

  getDateTimeField() {
    const fields = this.selectedLayerFields.filter((field) =>
      ['datetime', 'date', 'time'].includes(field.dataType?.toLocaleLowerCase())
    );
    return fields;
  }

  refreshSelectBox() {
    this._listSelectBox.forEach((selectBox) => {
      selectBox.refresh();
    });
  }

  //#endregion
}
