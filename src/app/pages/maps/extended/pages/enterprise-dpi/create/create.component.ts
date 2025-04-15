import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, KeyValueModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { BaseEntModel, EnterpriseDpiModel, UpdateEntDPIModel } from '../../../shared/models/extended-data.model';
import { MainService } from '@core/services/main/main.service';
import { EconomicSectorModel } from '@app/shared/models/main.model';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: UpdateEntDPIModel = new UpdateEntDPIModel;

  currentObjFields: LayerFieldsModel[] = []

  dataId: string = "";
  showingData: EnterpriseDpiModel = new EnterpriseDpiModel;
  allBaseEntData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = "";

  ecLevel1Data: EconomicSectorModel[] = []; 
  selectedECLevel1Data: EconomicSectorModel = new EconomicSectorModel;
  ecLevel2Data: EconomicSectorModel[] = []; 
  selectedECLevel2Data: EconomicSectorModel = new EconomicSectorModel;


  selectedGroupLv1: KeyValueModel = new KeyValueModel;
  selectedGroupLv2: KeyValueModel = new KeyValueModel;
  note: string = "";

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService,
    private mainService: MainService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.loadEconomicSectorsByLevel("1");
    this.loadEconomicSectorsByLevel("2");
    this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    this.loadObjFieldsData();
    this.loadData(this.extendedCode, this.dataId);
  }

  loadData(layerCode: string, id: string) {
    this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        if (this.showingData.groupLevel1) {
          this.selectedGroupLv1 = {
            key: "code",
            value: this.showingData.groupLevel1.code 
          }
          this.selectedECLevel1Data = this.showingData.groupLevel1;
          this.loadEconomicSectorsChilds(this.showingData.groupLevel1.id)
        }

        if (this.showingData.groupLevel2) {
          this.selectedGroupLv2 = {
            key: "code",
            value: this.showingData.groupLevel2 ? this.showingData.groupLevel2.code : ""
          }
          this.selectedECLevel2Data = this.showingData.groupLevel2;
        }
        
        this.note = this.showingData.note ? this.showingData.note : "";
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields){
      if (field.code.toLowerCase() === code.toLowerCase()) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  
  back(){
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  loadEconomicSectorsByLevel(level: string) {
    this.mainService.getListEconomicSectors("name", "asc", "", level).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        if (level === "1") this.ecLevel1Data = result.data;
        if (level === "2") this.ecLevel2Data = result.data;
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

  onSelectLevel1EC($event) {
    this.selectedECLevel1Data = $event.data as EconomicSectorModel;
    this.selectedGroupLv1.value = this.selectedECLevel1Data.code;
    this.selectedGroupLv2 = {
      key: "code",
      value: ""
    }
    this.loadEconomicSectorsChilds(this.selectedECLevel1Data.id);
  }

  onSelectLevel2EC($event) {
    this.selectedECLevel2Data = $event.data as EconomicSectorModel;
    this.selectedGroupLv2.value = this.selectedECLevel2Data.code;
  }

  //#region submit data
  submit(){
    this._returnData = new UpdateEntDPIModel;
    // if (this.note) this._returnData.note = this.note;
    // if (this.selectedGroupLv1.value) this._returnData.groupLevel1 = {
    //   code: this.selectedGroupLv1.value
    // }
    // if (this.selectedGroupLv2.value) this._returnData.groupLevel2 = {
    //   code: this.selectedGroupLv2.value
    // }
    this._returnData = {
      note: this.note,
      groupLevel1: {
        code: this.selectedGroupLv1.value
      },
      groupLevel2: {
        code: this.selectedGroupLv2.value
      }
    }
    this.update(this.dataId, this._returnData);
  }

  update(id: string, data){
    this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion
}
