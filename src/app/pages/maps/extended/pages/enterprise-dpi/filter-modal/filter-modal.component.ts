import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@core/services/main/main.service';
import { EconomicSectorModel, ObjTypeModel } from '@app/shared/models/main.model';
import { FilterEntDPIModel } from '../../../shared/models/extended-data.model';
import { NationalityService } from '@app/pages/category/shared/services/nationality-category.service';
import { NationalityModel } from '@app/pages/category/shared/models/nationality.model';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss']
})
export class FilterModalComponent implements OnInit {

  @Output() onFilter = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('filterEntDPIModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  filterData: FilterEntDPIModel = new FilterEntDPIModel;
  //Group lv 1-2-4(MainSectors)
  ecLevel1Data: EconomicSectorModel[] = []; 
  selectedECLevel1Data: EconomicSectorModel = new EconomicSectorModel;
  ecLevel2Data: EconomicSectorModel[] = []; 
  mainSectors: EconomicSectorModel[] = []; 
  //Ent Type
  typeCodeApiUrl: string = "{MainApiURL}/ObjType/byObjClass/EnterpriseDPI";
  typeData: ObjTypeModel[] = [];
  //Nationality type
  nationalityData: NationalityModel[] = [];

  selectedType: KeyValueModel = new KeyValueModel;
  selectedGroupLv1: KeyValueModel = new KeyValueModel;
  selectedGroupLv2: KeyValueModel = new KeyValueModel;
  selectedNationality: KeyValueModel = new KeyValueModel;
  selectedMainSector: KeyValueModel = new KeyValueModel;
  selectedMaxCC: number = null;
  selectedMinCC: number = null;

  constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal,
    private mainService: MainService, private nationService: NationalityService) { 
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {
    this.loadEconomicSectorsByLevel("1");
    this.loadEconomicSectorsByLevel("2");
    this.loadEconomicSectorsByLevel("4");
    this.loadNationality();
    this.loadType();
  }

  clickLink(){
    if (typeof this.selectedMinCC === 'number' && typeof this.selectedMaxCC === 'number') {
      if (this.selectedMinCC  > this.selectedMaxCC) {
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

  open(filterData: FilterEntDPIModel) {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title', 
      centered: false,
      size: this.size
    });
    this.modalReference.result.then((result) => {
      this.closeResult = `Closed with: ${result}`;
    }, (reason) => {
      this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
    });
    this.filterData = filterData;
    this.setFilterData(this.filterData);
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return  `with: ${reason}`;
    }
  }

  close(){
    this.modalReference.close();
  }

  setFilterData(filterData: FilterEntDPIModel){
    if (filterData.group1) {
      this.selectedECLevel1Data = this.getSelectedECLevel1Data(filterData.group1);
      if (this.selectedECLevel1Data.id) this.loadEconomicSectorsChilds(this.selectedECLevel1Data.id);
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
    this.selectedMainSector = {
      key: "code",
      value: filterData.mainSectorCode
    }
    this.selectedMaxCC = filterData.maxCharterCapital;
    this.selectedMinCC = filterData.minCharterCapital;
  }

  loadEconomicSectorsByLevel(level: string) {
    this.mainService.getListEconomicSectors("name", "asc", "", level).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (level === "1") this.ecLevel1Data = result.data;
        if (level === "2") this.ecLevel2Data = result.data;
        if (level === "4") this.mainSectors = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getSelectedECLevel1Data(code: string){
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
    this.mainService.getListEconomicSectorChilds("name", "asc", "", parentId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.ecLevel2Data = [];
        let allData = result.data as EconomicSectorModel[]
        for (let item of allData) {
          if (item.level === "2") this.ecLevel2Data.push(item);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadNationality(){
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

  loadType(){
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
    this.loadEconomicSectorsChilds(this.selectedECLevel1Data.id);
  }

  onSelectLevel2EC($event) {
    let data = $event.data as EconomicSectorModel;
    this.filterData.group2 = data.code;
  }

  onSelectMainSector($event) {
    let data = $event.data as EconomicSectorModel;
    this.filterData.mainSectorCode = data.code;
  }

  onSelectNationality($event){
    let data = $event.data as NationalityModel;
    this.filterData.nationalityCode = data.code2;
  }

  onSelectType($event){
    let data = $event.data as ObjTypeModel;
    this.filterData.typeCode = data.code;
  }

  reset() {
    this.filterData = {
      maxCharterCapital: null,
      minCharterCapital: null,
      typeCode: "",
      mainSectorCode: "",
      group1: "",
      group2: "",
      nationalityCode: ""
    };
    this.setFilterData(this.filterData);
  }

  checkShowingResetBtn(){
    if (typeof this.filterData.maxCharterCapital === "number" || typeof this.selectedMaxCC === "number") return true;
    if (typeof this.filterData.minCharterCapital === "number" || typeof this.selectedMinCC === "number") return true;
    if (this.filterData.typeCode) return true;
    if (this.filterData.mainSectorCode) return true;
    if (this.filterData.group1) return true;
    if (this.filterData.group2) return true;
    if (this.filterData.nationalityCode) return true;
    return false;
  }
}
