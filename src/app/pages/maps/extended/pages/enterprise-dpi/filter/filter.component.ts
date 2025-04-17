import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { EconomicSectorModel, ObjTypeModel } from '@app/shared/models/main.model';
import { FilterEntDPIModel } from '../../../shared/models/extended-data.model';
import { NationalityService } from '@app/pages/category/shared/services/nationality-category.service';
import { NationalityModel } from '@app/pages/category/shared/models/nationality.model';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
  animations: [
    trigger('slideRight', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(200px)' }),
        animate(
          '500ms ease-in',
          style({ opacity: 1, transform: 'translateX(0)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '500ms ease-in',
          style({ opacity: 0, transform: 'translateX(200px)' })
        ),
      ]),
    ]),
  ]
})
export class FilterComponent implements OnInit {

  @Output() onFilter = new EventEmitter<object>();
  @Output() onExportExcel = new EventEmitter<object>();

  filterData: FilterEntDPIModel = new FilterEntDPIModel;
  //Group lv 1-2-4(MainSectors)
  ecLevel1Data: EconomicSectorModel[] = [];
  selectedECLevel1Data: EconomicSectorModel = new EconomicSectorModel;
  ecLevel2Data: EconomicSectorModel[] = [];
  typeSectors: EconomicSectorModel[] = [
    { code: "main", name: "Ngành nghề chính" } as EconomicSectorModel,
    { code: "support", name: "Ngành nghề hỗ trợ" } as EconomicSectorModel,
  ];
  mainSectors: EconomicSectorModel[] = [];
  supportSectors: EconomicSectorModel[] = [];
  //Ent Type
  typeCodeApiUrl: string = "{CatApiURL}/ObjType/byObjClass/EnterpriseDPI";
  typeData: ObjTypeModel[] = [];
  //Nationality type
  nationalityData: NationalityModel[] = [];

  selectedType: KeyValueModel = new KeyValueModel;
  selectedGroupLv1: KeyValueModel = new KeyValueModel;
  selectedGroupLv2: KeyValueModel = new KeyValueModel;
  selectedNationality: KeyValueModel = new KeyValueModel;
  selectedTypeSector: KeyValueModel = new KeyValueModel;
  selectedMainSector: KeyValueModel = new KeyValueModel;
  selectedSupportSector: KeyValueModel = new KeyValueModel;
  selectedMaxCC: number = null;
  selectedMinCC: number = null;

  isHidden: boolean = true;

  labelSelectAll: string = "--- Chọn tất cả ---";

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService,
    private mainService: MainService, private nationService: NationalityService) {
    this.loadEconomicSectorsByLevel("1");
    this.loadEconomicSectorsByLevel("2");
    this.loadEconomicSectorsByLevel("4");
    this.loadSupportSector();
    this.loadNationality();
    this.loadType();
    // if (!this.filterData) this.reset(); 
    // else this.setFilterData(this.filterData);
  }

  ngOnChanges(): void {
    this.setFilterData(this.filterData);
  }

  ngOnInit(): void {

  }

  clickLink() {
    if (typeof this.selectedMinCC === 'number' && typeof this.selectedMaxCC === 'number') {
      if (this.selectedMinCC > this.selectedMaxCC) {
        this.toast.error(this.translate.instant("extended-management-ent_dpi_filter-charter_capital-error"));
      } else {
        this.filterData.maxCharterCapital = this.selectedMaxCC;
        this.filterData.minCharterCapital = this.selectedMinCC;
        this.onFilter.emit(this.filterData);
      }
    } else {
      this.filterData.maxCharterCapital = this.selectedMaxCC;
      this.filterData.minCharterCapital = this.selectedMinCC;
      this.onFilter.emit(this.filterData);
    }
  }

  show(filterData: FilterEntDPIModel) {
    this.filterData = filterData;
    this.setFilterData(this.filterData)
    this.isHidden = false;
  }

  hide() {
    this.isHidden = true;
  }

  setFilterData(filterData: FilterEntDPIModel) {
    if (filterData.group1) {
      this.selectedECLevel1Data = this.getSelectedECLevel1Data(filterData.group1);
      if (this.selectedECLevel1Data && this.selectedECLevel1Data.id) this.loadEconomicSectorsChilds(this.selectedECLevel1Data.id);
    } else {
      this.loadEconomicSectorsByLevel("2");
    }
    this.selectedType = {
      key: "code",
      value: filterData.typeCode
    }
    this.selectedGroupLv1 = {
      key: "code",
      value: filterData.group1
    }
    this.selectedGroupLv2 = {
      key: "code",
      value: filterData.group2
    }
    this.selectedNationality = {
      key: "code",
      value: filterData.nationalityCode
    }
    this.selectedTypeSector = {
      key: "code",
      value: filterData.typeSectorCode
    }
    this.selectedMainSector = {
      key: "code",
      value: filterData.mainSectorCode
    }
    this.selectedSupportSector = {
      key: "id",
      value: filterData.supportIndustryId
    }
    this.selectedMaxCC = filterData.maxCharterCapital;
    this.selectedMinCC = filterData.minCharterCapital;
  }

  loadEconomicSectorsByLevel(level: string) {
    this.mainService.getListEconomicSectors("code", "asc", "", level).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        const data = result.data.map(item => {
          item.name = item.code + ' - ' + item.name;
          return item;
        });

        if (level === "1") {
          this.ecLevel1Data = data;

          const selectAllItem = new EconomicSectorModel()
          selectAllItem.level = level;
          selectAllItem.name = this.labelSelectAll;

          this.ecLevel1Data.unshift(selectAllItem);
        }
        if (level === "2") {
          this.ecLevel2Data = data;

          const selectAllItem = new EconomicSectorModel()
          selectAllItem.level = level;
          selectAllItem.name = this.labelSelectAll;

          this.ecLevel2Data.unshift(selectAllItem);
        }
        if (level === "4") {
          this.mainSectors = data;
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadSupportSector() {
    this.mainService.getListSupportSectors("name", "asc", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.supportSectors = result.data.map(item => {
          item.name = item.code + ' - ' + item.name;
          return item;
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getSelectedECLevel1Data(code: string) {
    let data: EconomicSectorModel;
    for (let item of this.ecLevel1Data) {
      if (item.code === code) {
        data = item;
        break;
      }
    }
    return data;
  }

  loadEconomicSectorsChilds(parentId: string) {
    this.mainService.getListEconomicSectorChilds("code", "asc", "", parentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.ecLevel2Data = [];
        const level = "2";
        const allData = result.data.map(item => {
          item.name = item.code + " - " + item.name;
          return item;
        })
        for (let item of allData) {
          if (item.level === level) this.ecLevel2Data.push(item);
        }

        const selectAllItem = new EconomicSectorModel()
        selectAllItem.level = level;
        selectAllItem.name = this.labelSelectAll;

        this.ecLevel2Data.unshift(selectAllItem);

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadNationality() {
    this.nationService.searchNationalitys("name", "asc", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.nationalityData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadType() {
    this.mainService.getListByApiUrl(this.typeCodeApiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.typeData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onSelectLevel1EC($event) {
    this.selectedECLevel1Data = $event.data as EconomicSectorModel;
    this.filterData.group1 = this.selectedECLevel1Data.code;
    this.selectedGroupLv1.value = this.selectedECLevel1Data.code;
    this.selectedGroupLv2 = {
      key: "code",
      value: ""
    }
    if (this.selectedECLevel1Data.id) {
      this.loadEconomicSectorsChilds(this.selectedECLevel1Data.id);
    } else {
      this.loadEconomicSectorsByLevel("2");
    }
  }

  onSelectLevel2EC($event) {
    let data = $event.data as EconomicSectorModel;
    this.filterData.group2 = data.code;
  }

  onSelectTypeSector($event) {
    let data = $event.data as EconomicSectorModel;
    this.selectedTypeSector.key = data.code;
    this.selectedMainSector = new KeyValueModel;
    this.selectedSupportSector = new KeyValueModel;

    this.filterData.typeSectorCode = data.code;
    this.filterData.supportIndustryId = "";
    this.filterData.mainSectorCode = "";
  }

  onSelectMainSector($event) {
    let data = $event.data as EconomicSectorModel;
    this.selectedMainSector.key = data.code;
    this.selectedSupportSector = new KeyValueModel;

    this.filterData.mainSectorCode = data.code;
    this.filterData.supportIndustryId = "";
  }

  onSelectSupportSector($event) {
    let data = $event.data as EconomicSectorModel;
    this.selectedSupportSector.key = data.id;
    this.selectedMainSector = new KeyValueModel;
    
    this.filterData.supportIndustryId = data.id;
    this.filterData.mainSectorCode = "";
  }

  onSelectNationality($event) {
    let data = $event.data as NationalityModel;
    this.filterData.nationalityCode = data.code2;
  }

  onSelectType($event) {
    let data = $event.data as ObjTypeModel;
    this.filterData.typeCode = data.code;
  }

  reset() {
    this.filterData = {
      maxCharterCapital: null,
      minCharterCapital: null,
      typeCode: "",
      typeSectorCode: "",
      mainSectorCode: "",
      supportIndustryId: "",
      group1: "",
      group2: "",
      nationalityCode: ""
    };
    this.setFilterData(this.filterData);
    this.clickLink();
  }

  checkShowingResetBtn() {
    if (typeof this.filterData.maxCharterCapital === "number" || typeof this.selectedMaxCC === "number") return true;
    if (typeof this.filterData.minCharterCapital === "number" || typeof this.selectedMinCC === "number") return true;
    if (this.filterData.typeCode) return true;
    if (this.filterData.typeSectorCode) return true;
    if (this.filterData.mainSectorCode) return true;
    if (this.filterData.supportIndustryId) return true;
    if (this.filterData.group1) return true;
    if (this.filterData.group2) return true;
    if (this.filterData.nationalityCode) return true;
    return false;
  }

  exportExcel() {
    this.onExportExcel.emit();
  }

}
