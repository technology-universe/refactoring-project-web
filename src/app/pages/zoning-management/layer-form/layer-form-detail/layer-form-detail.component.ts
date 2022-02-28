import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FormGroup } from '@angular/forms';
import { StageService } from '@app/pages/zoning-management/shared/services/stage.service';
import { LayerFormDetailCreateComponent } from './layer-form-detail-create/layer-form-detail-create.component';
import { ChemistryExplosiveDetailService } from '@app/pages/zoning-management/shared/services/chemistry-explosive-detail.service';
import { ElecEnergyDetailService } from '@app/pages/zoning-management/shared/services/elec-energy-detail.service';
import { FoodDetailService } from '@app/pages/zoning-management/shared/services/food-detail.service';
import { IndustrialClustersDetailService } from '@app/pages/zoning-management/shared/services/industrial-clusters-detail.service';
import { IndustrialParkDetailService } from '@app/pages/zoning-management/shared/services/industrial-park-detail.service';
import { LogisticDetailService } from '@app/pages/zoning-management/shared/services/logistic-detail.service';
import { LpgDetailService } from '@app/pages/zoning-management/shared/services/lpg-detail.service';
import { MallDetailService } from '@app/pages/zoning-management/shared/services/mall-detail.service';
import { MarketDetailService } from '@app/pages/zoning-management/shared/services/market-detail.service';
import { MechMetalDetailService } from '@app/pages/zoning-management/shared/services/mech-metal-detail.service';
import { MiningMineralDetailService } from '@app/pages/zoning-management/shared/services/mining-mineral-detail.service';
import { PetrolDetailService } from '@app/pages/zoning-management/shared/services/petrol-detail.service';
import { SupermarketDetailService } from '@app/pages/zoning-management/shared/services/supermarket-detail.service';
import { TradeSectorDetailService } from '@app/pages/zoning-management/shared/services/trade-sector-detail.service';
import { LayerFormDetailDetailComponent } from './layer-form-detail-detail/layer-form-detail-detail.component';
import { AuthService } from '@core/services/auth/auth.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@app/pages/zoning-management/shared/services/layerlist.service';
import { Basic } from '@core/lib/basic';
import { LayerFormService } from '@app/pages/zoning-management/shared/services/layer-form.service';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PopupConfig } from '@app/pages/zoning-management/reused/popup-data/poup-data.config';

@Component({
  selector: 'layer-form-detail',
  templateUrl: './layer-form-detail.component.html',
  styleUrls: ['./layer-form-detail.component.scss']
})
export class LayerFormDetailComponent implements OnInit {
  /***************************************************
  **Component hiển thị giao diện danh sách quy hoạch**
  ****************************************************/
  @ViewChild(LayerFormDetailCreateComponent) _detailCreate;
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(LayerFormDetailDetailComponent) _detailComponent

  @Input() numOfMarketDetail: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() choseLocationIndCltDet = new EventEmitter<object>();

  //#region variable constant
  listPlanningDetail: any[] = [];
  planningType: string;
  planningCode: string;

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  isHidden: boolean = true;
  isShowCreate: boolean = false;
  isShowDetail: boolean = false;
  isShowIndCltDetailCreate: boolean = false;
  actionFormGroup: FormGroup;
  title: string;
  titleDelete: string;
  subTitleDelete: string;
  notifyDeteleSuccess: string;
  titleDetail: string;
  titleUpdate: string;
  titleCreate: string;
  notifyUpđateSuccess: string;
  modalType: string;
  objType: string;
  services: any;
  layerCode: string;

  isCreatePage: boolean;
  layerFields: LayerFieldsModel[] = [];
  listHeader: any[] = [];
  listDataShow: any[] = [];
  _listShow: any[] = PopupConfig.showList;
  //check permission
  objClass: string = '';
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionViewType: PermissionType = PermissionType.view;
  //#endregion

  constructor(public toast: ToastrService, public translate: TranslateService, public stageService: StageService,
    public activatedRoute: ActivatedRoute, private authService: AuthService,
    private chemistryExplosiveDetailService: ChemistryExplosiveDetailService,
    private elecEnergyDetailService: ElecEnergyDetailService,
    private foodDetailService: FoodDetailService,
    private industrialClustersDetailService: IndustrialClustersDetailService,
    private industrialParkDetailService: IndustrialParkDetailService,
    private logisticDetailService: LogisticDetailService,
    private lpgDetailService: LpgDetailService,
    private mallDetailService: MallDetailService,
    private marketDetailService: MarketDetailService,
    private mechMetalDetailService: MechMetalDetailService,
    private miningMineralDetailService: MiningMineralDetailService,
    private petrolDetailService: PetrolDetailService,
    private supermarketDetailService: SupermarketDetailService,
    private tradeSectorDetailService: TradeSectorDetailService,
    private layerListService: LayerListService,
    private layerFormService: LayerFormService,
    private userPermService: UserPermissionService
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : this.planningCode;
      this.sortOrder = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.layerFormService.childEventListner().subscribe(data => {
      if (data.isCall) {
        this.isHidden = true;
      }
    });
    this.layerFormService.parentEventListner().subscribe(data => {
      if (data.isCall) {
        this.isHidden = false;
      }
    });
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    if (!objClass.id) return false;
    return this.userPermService.checkPermission(objClass, type)
  }

  async getCurrentObjClass() {
    try {
      await this.userPermService.getObjClassByCode(this.objClass, "").toPromise().then(async rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ObjClassModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
              this.currentObjClass = oc;
              break;
            }
          }
          if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  //#region load data & crud data
  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.listPlanningDetail = [];
      this.services.getList(sortBy, sortOrder, searchKey, this.planningCode, this.planningType).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listPlanningDetail = result.data;
          this.getLayerFields(this.layerCode, '');
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event['search_string'];
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

  delete(id: string) {
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    this.deleteModal.close();
    try {
      this.services.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.notifyDeteleSuccess);
          this.searchData(this.sortBy, this.sortOrder, this.searchKey);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion

  //#region event emitter
  async open(planningType: string, planningCode: string, layerCode: string, currentObjClass: any) {
    this.objClass = layerCode;
    this.currentObjClass = currentObjClass
    // await this.getCurrentObjClass();
    this.isHidden = false;
    this.planningType = planningType;
    this.planningCode = planningCode;
    this.setTitle(layerCode);
    if (this.planningCode !== "") {
      this.isCreatePage = false;
      this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    } else {
      this.isCreatePage = true;
    }
  }

  close() {
    this.isHidden = true;
    this.listDataShow = [];
    this.listHeader = [];
    this.onClose.emit();
    // this.onClose.emit({
    //   formCall: this.formCall,
    //   planningCode: this.planningCode,
    //   planningId: this.planningId
    // });
  }

  back() {
    this.close();
  }

  choseLocation() {
    this.choseLocationIndCltDet.emit();
    this.isHidden = true;
  }

  unHide() {
    this.isHidden = false;
    this._detailCreate.unHide();
  }
  //#endregion

  //#region planning detail create
  openDetailCreate(planning: any, isCreatePage: number) {
    // if (marketDetId == '' && isCreatePage == 1) {
    //   let parent = this.numOfMarketDetail;
    //   let child = this.listPlanningDetail.length;
    //   if (parent == null || parent == '') {
    //     // DO NOTHING
    //   }
    //   else {
    //     let numParent = Number(parent)
    //     if (child < numParent) {
    //       // DO NOTHING
    //     }
    //     else {
    //       return this.toast.error(this.translate.instant('zoning-management-det-create-invalid'));
    //     }
    //   }
    // }
    if (!this.isShowIndCltDetailCreate) {
      this._detailCreate.planningCode = this.planningCode;
      this._detailCreate.planningType = this.planningType;
      let data = {
        service: this.services,
        layerFields: this.layerFields,
        subTitleDelete: this.subTitleDelete,
        objType: this.objType,
        layerCode: this.layerCode,
        titleDetail: this.titleDetail,
        planningId: planning.id,
        planningCodeDetail: planning.code,
        planningCode: this.planningCode,
        planningType: this.planningType,
        titleCreate: this.titleCreate,
        titleUpdate: this.titleUpdate,
        isCreatePage: isCreatePage,
        currentObjClass: this.currentObjClass
        // formCall: formCall
      }
      this._detailCreate.open(data);
      this.isShowIndCltDetailCreate = !this.isShowIndCltDetailCreate;
    }
    else this._detailCreate.close();
  }

  closeDetailCreate() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    this.isShowIndCltDetailCreate = false;
  }

  openDetailComponent(id: string) {
    const data = {
      planningDetailId: id,
      service: this.services,
      titleDetail: this.titleDetail,
      titleUpdate: this.titleUpdate,
      titleDelete: this.titleDelete,
      subTitleDelete: this.subTitleDelete,
      notifyDeteleSuccess: this.notifyDeteleSuccess,
      layerCode: this.layerCode,
      layerFields: this.layerFields,
      currentObjClass: this.currentObjClass
    }
    this._detailComponent.open(data);
  }

  closeDetailComponent() {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

  getLayerFields(layerCode, layerSubCode) {
    this.listDataShow = [];
    this.layerFields = [];
    this.listHeader = [];
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          this.layerFields = result.data.filter(item => item.allowShare === 1);
          for (let i = 0; i < this.layerFields.length; i++) {
            for (let j = 0; j < this._listShow.length; j++) {
              if (layerCode.toLowerCase() == this._listShow[j].layer.toLowerCase() && this.layerFields[i].code.toLowerCase() == this._listShow[j].col.toLowerCase()) {
                this.listHeader.push(this.layerFields[i]);
              }
            }
          }
          for (let i = 0; i < this.listHeader.length; i++) {
            let code = Basic.lowercaseFirstLetter(this.listHeader[i].code);
            this.listDataShow.push(code);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  setTitle(layerCode: string) {
    this.layerCode = layerCode;
    switch (this.planningType) {
      case "CHO_MOI":
        this.title = this.translate.instant('zoning-management-market-det-est');
        this.titleDetail = this.translate.instant('zoning-management-market-detail-new');
        this.titleCreate = this.translate.instant('zoning-management-market-det-create-est');
        this.titleUpdate = this.translate.instant('zoning-management-market-det-update-est');
        break;
      case "CHO_GIAITOA":
        this.title = this.translate.instant('zoning-management-market-det-dis');
        this.titleDetail = this.translate.instant('zoning-management-market-detail-dis');
        this.titleCreate = this.translate.instant('zoning-management-market-det-create-dis');
        this.titleUpdate = this.translate.instant('zoning-management-market-det-update-dis');
        break;
      case "CHO_NANGCAP":
        this.title = this.translate.instant('zoning-management-market-det-upg');
        this.titleDetail = this.translate.instant('zoning-management-market-detail-upg');
        this.titleCreate = this.translate.instant('zoning-management-market-det-create-upg');
        this.titleUpdate = this.translate.instant('zoning-management-market-det-update-upg');
        break;
      case "CHO_RAKHOIQUYHOACH":
        this.title = this.translate.instant('zoning-management-market-det-can');
        this.titleDetail = this.translate.instant('zoning-management-market-detail-can');
        this.titleCreate = this.translate.instant('zoning-management-market-det-create-can');
        this.titleUpdate = this.translate.instant('zoning-management-market-det-update-can');
        break;
      case "CCN_MOI":
        this.title = this.translate.instant('zoning-management-ind-clt-det-new');
        this.titleDetail = this.translate.instant('zoning-management-ind-clt-det-detail-new');
        this.titleCreate = this.translate.instant('zoning-management-ind-clt-det-create-new');
        this.titleUpdate = this.translate.instant('zoning-management-ind-clt-det-update-new');
        break;
      case "CCN_CHINHTRANG":
        this.title = this.translate.instant('zoning-management-ind-clt-det-upgrade');
        this.titleDetail = this.translate.instant('zoning-management-ind-clt-det-detail-upgrade');
        this.titleCreate = this.translate.instant('zoning-management-ind-clt-det-create-upgrade');
        this.titleUpdate = this.translate.instant('zoning-management-ind-clt-det-update-upgrade');
        break;
      case "CCN_MORONG":
        this.title = this.translate.instant('zoning-management-ind-clt-det-expand');
        this.titleDetail = this.translate.instant('zoning-management-ind-clt-det-detail-expand');
        this.titleCreate = this.translate.instant('zoning-management-ind-clt-det-create-expand');
        this.titleUpdate = this.translate.instant('zoning-management-ind-clt-det-update-expand');
        break;
      case "KCN_MOI":
        this.title = this.translate.instant('zoning-management-ind-park-det-new');
        this.titleDetail = this.translate.instant('zoning-management-ind-park-det-detail-new');
        this.titleCreate = this.translate.instant('zoning-management-ind-park-det-create-new');
        this.titleUpdate = this.translate.instant('zoning-management-ind-park-det-update-new');
        break;
      case "KCN_CHINHTRANG":
        this.title = this.translate.instant('zoning-management-ind-park-det-upgrade');
        this.titleDetail = this.translate.instant('zoning-management-ind-park-det-detail-upgrade');
        this.titleCreate = this.translate.instant('zoning-management-ind-park-det-create-upgrade');
        this.titleUpdate = this.translate.instant('zoning-management-ind-park-det-update-upgrade');
        break;
      case "KCN_MORONG":
        this.title = this.translate.instant('zoning-management-ind-park-det-expand');
        this.titleDetail = this.translate.instant('zoning-management-ind-park-det-detail-expand');
        this.titleCreate = this.translate.instant('zoning-management-ind-park-det-create-expand');
        this.titleUpdate = this.translate.instant('zoning-management-ind-park-det-update-expand');
        break;
      case "LPG_KHOMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-warehouse');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-warehouse');
        this.titleCreate = this.translate.instant('zoning-management-lpg-det-warehouse_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-warehouse_update');
        break;
      case "LPG_TRAMCHIETNAPMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-filling');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-filling');
        this.titleCreate = this.translate.instant('zoning-management-lpg-det-filling_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-filling_update');
        break;
      case "LPG_KHOTHANHPHAMMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-finish-product');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-finish-product');
        this.titleCreate = this.translate.instant('zoning-management-lpg-det-finish-product_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-finish-product_update');
        break;
      case "LPG_TRAMDUONGONGMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-pipeline');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-pipeline');
        this.titleCreate = this.translate.instant('zoning-management-lpg-det-pipeline_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-pipeline_update');
        break;
      case "LPG_TRAMOTOMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-car-station');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-car-station');
        this.titleCreate = this.translate.instant('zoning-management-lpg-det-car-station_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-car-station_update');
        break;
      case "LPG_CUAHANGMOI":
        this.title = this.translate.instant('zoning-management-lpg-det-gas-station');
        this.titleDetail = this.translate.instant('zoning-management-lpg-detail-gas-station');
        this.titleCreate = this.translate.instant('zoning-management-lpg-detail-gas-station_create');
        this.titleUpdate = this.translate.instant('zoning-management-lpg-det-car-station_update');
        break;
      case "TTTM_MOI":
        this.title = this.translate.instant('zoning-management-mall-det-est');
        this.titleDetail = this.translate.instant('zoning-management-mall-detail-new');
        this.titleCreate = this.translate.instant('zoning-management-mall-det-create-est');
        this.titleUpdate = this.translate.instant('zoning-management-mall-det-update-est');
        break;
      case "TTTM_GIAITOA":
        this.title = this.translate.instant('zoning-management-mall-det-dis');
        this.titleDetail = this.translate.instant('zoning-management-mall-detail-dis');
        this.titleCreate = this.translate.instant('zoning-management-mall-det-create-dis');
        this.titleUpdate = this.translate.instant('zoning-management-mall-det-update-dis');
        break;
      case "TTTM_NANGCAP":
        this.title = this.translate.instant('zoning-management-mall-det-upg');
        this.titleDetail = this.translate.instant('zoning-management-mall-detail-upg');
        this.titleCreate = this.translate.instant('zoning-management-mall-det-create-upg');
        this.titleUpdate = this.translate.instant('zoning-management-mall-det-update-upg');
        break;
      case "TTTM_RAKHOIQUYHOACH":
        this.title = this.translate.instant('zoning-management-mall-det-can');
        this.titleDetail = this.translate.instant('zoning-management-mall-detail-can');
        this.titleCreate = this.translate.instant('zoning-management-mall-det-create-can');
        this.titleUpdate = this.translate.instant('zoning-management-mall-det-update-can');
        break;
      case "PETROL_CUAHANGMOI":
        this.title = this.translate.instant('zoning-management-petrol-det-store');
        this.titleDetail = this.translate.instant('zoning-management-petrol-det-detail-store');
        this.titleCreate = this.translate.instant('zoning-management-petrol-det-store-create');
        this.titleUpdate = this.translate.instant('zoning-management-petrol-det-store-update');
        break;
      case "PETROL_KHOMOI":
        this.title = this.translate.instant('zoning-management-petrol-det-storage');
        this.titleDetail = this.translate.instant('zoning-management-petrol-det-detail-storage');
        this.titleCreate = this.translate.instant('zoning-management-petrol-det-storage-create');
        this.titleUpdate = this.translate.instant('zoning-management-petrol-det-storage-update');
        break;
      case "SIEUTHI_MOI":
        this.title = this.translate.instant('zoning-management-supermarket-det-est');
        this.titleDetail = this.translate.instant('zoning-management-supermarket-detail-new');
        this.titleCreate = this.translate.instant('zoning-management-supermarket-det-create-est');
        this.titleUpdate = this.translate.instant('zoning-management-supermarket-det-update-est');
        break;
      case "SIEUTHI_GIAITOA":
        this.title = this.translate.instant('zoning-management-supermarket-det-dis');
        this.titleDetail = this.translate.instant('zoning-management-supermarket-detail-dis');
        this.titleCreate = this.translate.instant('zoning-management-supermarket-det-create-dis');
        this.titleUpdate = this.translate.instant('zoning-management-supermarket-det-update-dis');
        break;
      case "SIEUTHI_NANGCAP":
        this.title = this.translate.instant('zoning-management-supermarket-det-upg');
        this.titleDetail = this.translate.instant('zoning-management-supermarket-detail-upg');
        this.titleCreate = this.translate.instant('zoning-management-supermarket-det-create-upg');
        this.titleUpdate = this.translate.instant('zoning-management-supermarket-det-update-upg');
        break;
      case "SIEUTHI_RAKHOIQUYHOACH":
        this.title = this.translate.instant('zoning-management-supermarket-det-can');
        this.titleDetail = this.translate.instant('zoning-management-supermarket-detail-can');
        this.titleCreate = this.translate.instant('zoning-management-supermarket-det-create-can');
        this.titleUpdate = this.translate.instant('zoning-management-supermarket-det-update-can');
        break;
      default:
        break;
    }
    switch (layerCode) {
      case "ITPIndustrialClusterDetail":
        this.services = this.industrialClustersDetailService;
        this.titleDelete = "zoning-management-ind-cluster-confirmdelete_title";
        this.subTitleDelete = "zoning-management-ind-cluster-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-ind-cluster-delete-success');
        this.objType = 'IndustrialClustersType';
        break;
      case "ITPIndustrialParkDetail":
        this.services = this.industrialParkDetailService;
        this.titleDelete = "zoning-management-ind-park-confirmdelete_title";
        this.subTitleDelete = "zoning-management-ind-park-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-ind-park-delete-success');
        this.objType = 'IndustrialParksType';
        break;
      case "ITPMarketDetail":
        this.services = this.marketDetailService;
        this.titleDelete = "zoning-management-market-confirmdelete_title";
        this.subTitleDelete = "zoning-management-market-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-market-delete-success');
        this.objType = 'MarketTypeDetail';
        break;
      case "ITPSuperMarketDetail":
        this.services = this.supermarketDetailService;
        this.titleDelete = "zoning-management-supermarket-confirmdelete_title";
        this.subTitleDelete = "zoning-management-supermarket-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-supermarket-delete-success');
        this.objType = 'SuperMarketTypeDetail';
        break;
      case "ITPMallDetail":
        this.services = this.mallDetailService;
        this.titleDelete = "zoning-management-mall-confirmdelete_title";
        this.subTitleDelete = "zoning-management-mall-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-mall-delete-success');
        this.objType = 'MallType';
        break;
      case "ITPBusinessLPGDetail":
        this.services = this.lpgDetailService;
        this.titleDelete = "zoning-management-lpg-confirmdelete_title";
        this.subTitleDelete = "zoning-management-lpg-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-lpg-delete-success');
        this.objType = '';
        break;
      case "ITPPetrolDetail":
        this.services = this.petrolDetailService;
        this.titleDelete = "zoning-management-petrol-confirmdelete_title";
        this.subTitleDelete = "zoning-management-petrol-confirmdelete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-petrol-delete-success');
        this.objType = 'PetrolTypeDetail';
        break;
      case "ITPTradeSectorDetail":
        this.title = this.translate.instant('zoning-management-trade-sector-planning');
        this.titleDetail = this.translate.instant('zoning-management-trade-sector-det');
        this.services = this.tradeSectorDetailService;
        this.titleDelete = "zoning-management-trade-sector-confirm-delete_title";
        this.subTitleDelete = "zoning-management-trade-sector-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-trade-sector-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-trade-sector-create');
        this.titleUpdate = this.translate.instant('zoning-management-trade-sector-update');
        break;
      case "ITPElectricityEnergyDetail":
        this.title = this.translate.instant('zoning-management-electricity-energy-planning');
        this.titleDetail = this.translate.instant('zoning-management-electricity-energy-det');
        this.services = this.elecEnergyDetailService;
        this.titleDelete = "zoning-management-electricity-energ-confirm-delete_title";
        this.subTitleDelete = "zoning-management-electricity-energ-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-electricity-energy-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-electricity-energy-create');
        this.titleUpdate = this.translate.instant('zoning-management-electricity-energy-update');
        break;
      case "ITPLogisticDetail":
        this.title = this.translate.instant('zoning-management-logistics-service-planning');
        this.titleDetail = this.translate.instant('zoning-management-logistics-service-det');
        this.services = this.logisticDetailService;
        this.titleDelete = "zoning-management-logistics-service-confirm-delete_title";
        this.subTitleDelete = "zoning-management-logistics-service-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-logistics-service-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-logistics-service-create');
        this.titleUpdate = this.translate.instant('zoning-management-logistics-service-update');
        break;
      case "ITPMechMetalDetail":
        this.title = this.translate.instant('zoning-management-mechanical-metallurgical-planning');
        this.titleDetail = this.translate.instant('zoning-management-mechanical-metallurgical-det');
        this.services = this.mechMetalDetailService;
        this.titleDelete = "zoning-management-logistics-service-confirm-delete_title";
        this.subTitleDelete = "zoning-management-logistics-service-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-mechanical-metallurgical-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-mechanical-metallurgical-create');
        this.titleUpdate = this.translate.instant('zoning-management-mechanical-metallurgical-update');
        break;
      case "ITPFoodDetail":
        this.title = this.translate.instant('zoning-management-food-planning');
        this.titleDetail = this.translate.instant('zoning-management-food-det');
        this.services = this.foodDetailService;
        this.titleDelete = "zoning-management-food-confirm-delete_title";
        this.subTitleDelete = "zoning-management-food-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-food-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-food-create');
        this.titleUpdate = this.translate.instant('zoning-management-food-update');
        break;
      case "ITPMiningMineralDetail":
        this.title = this.translate.instant('zoning-management-mining-mineral-planning');
        this.titleDetail = this.translate.instant('zoning-management-mining-mineral-det');
        this.services = this.miningMineralDetailService;
        this.titleDelete = "zoning-management-mining-mineral-confirm-delete_title";
        this.subTitleDelete = "zoning-management-mining-mineral-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-mining-mineral-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-mining-mineral-create');
        this.titleUpdate = this.translate.instant('zoning-management-mining-mineral-update');
        break;
      case "ITPChemistryExplosiveDetail":
        this.title = this.translate.instant('zoning-management-chemistry-explosives-planning');
        this.titleDetail = this.translate.instant('zoning-management-chemistry-explosives-det');
        this.services = this.chemistryExplosiveDetailService;
        this.titleDelete = "zoning-management-chemistry-explosives-confirm-delete_title";
        this.subTitleDelete = "zoning-management-chemistry-explosives-confirm_delete_subtitle";
        this.notifyDeteleSuccess = this.translate.instant('zoning-management-chemistry-explosives-delete-success');
        this.objType = '';
        this.titleCreate = this.translate.instant('zoning-management-chemistry-explosives-create');
        this.titleUpdate = this.translate.instant('zoning-management-chemistry-explosives-update');
        break;
      default:
        break;
    }
  }

  //#endregion

}
