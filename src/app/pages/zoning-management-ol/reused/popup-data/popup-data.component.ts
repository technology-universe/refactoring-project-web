import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupExtendComponent } from './popup-extend/popup-extend.component';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { PopupConfig } from './poup-data.config';
import { Basic } from '@app/core/lib/basic';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerListService } from '../../shared/services/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { IndustrialClustersService } from '@app/pages/zoning-management-ol/shared/services/industrial-clusters.service';
import { IndustrialParkService } from '@app/pages/zoning-management-ol/shared/services/industrial-park.service';
import { MarketService } from '../../shared/services/market.service';
import { SupermarketService } from '../../shared/services/supermarket.service';
import { MallService } from '../../shared/services/mall.service';
import { LpgService } from '../../shared/services/lpg.service';
import { PetrolService } from '../../shared/services/petrol.service';
import { ElecEnergyService } from '../../shared/services/elec-energy.service';
import { LogisticService } from '../../shared/services/logistic.service';
import { FoodService } from '../../shared/services/food.service';
import { MiningMineralService } from '../../shared/services/mining-mineral.service';
import { ChemistryExplosiveService } from '../../shared/services/chemistry-explosive.service';
import { MechMetalService } from '../../shared/services/mech-metal.service';
import { TradeSectorService } from '../../shared/services/trade-sector.service';

@Component({
  selector: 'zoning-popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' }))
      ])
    ])
  ]
})
export class PopupDataComponent implements OnInit {
  /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/
  //#region variable contant
  @Input() position: string;
  @Output() onClose = new EventEmitter<object>();
  @Output() onDeleteFeature = new EventEmitter<object>();
  @Output() onUpdateFeature = new EventEmitter<object>();
  @ViewChild(PopupExtendComponent) popupExtend;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  //popup
  _data: object = {};
  _title: string = "";
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  _basicInforFields: string[] = PopupConfig.basicInforFields;
  _notShowingFields: string[] = PopupConfig.notShowingFields;
  _basicInforData: object;
  _detailInforData: object;
  _zoningInfoData: object;
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isShowZoningInfor: boolean = true;
  _isMinimizePopup: boolean = false;
  layerFields: LayerFieldsModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  content: string = "";
  isHiddenPopup: boolean = true;
  //#endregion

  constructor(
    public translate: TranslateService,
    private pubSubService: PubSubService,
    private toast: ToastrService,
    private layerListService: LayerListService,
    private authService: AuthService,
    private userPermService: UserPermissionService,
    private industrialClustersService: IndustrialClustersService,
    private industrialParksService: IndustrialParkService,
    private marketService: MarketService,
    private mallService: MallService,
    private supermarketService: SupermarketService,
    private lpgService: LpgService,
    private petrolService: PetrolService,
    private elecEnergyService: ElecEnergyService,
    private logisticService: LogisticService,
    private foodService: FoodService,
    private miningMineralService: MiningMineralService,
    private chemistryExplosiveService: ChemistryExplosiveService,
    private mechMetalService: MechMetalService,
    private tradeSectorService: TradeSectorService) {
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
    this.loadData();
    if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }

  //#region load layer list
  loadData() {
    try {
      this.layerListService.getList("name", "asc", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  getCurrentLayerForPopup(code: string, subCode: string) {
    for (let item of this.listLayers) {
      if (item.code === code && item.subCode === subCode) return item;
    }
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
  }

  getLayerFields(layerCode, layerSubCode, getFieldZoning?) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerFields = result.data as LayerFieldsModel[];
          // check allow share
          // this.layerFields = result.data.filter(item => item.allowShare === 1);
          if (getFieldZoning) {
            this.checkNotSharingZoningFields(this.layerFields);
          } else {
            this.checkNotSharingFields(this.layerFields);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  checkNotSharingFields(layerFields: LayerFieldsModel[]) {
    //create basic data and detail data
    this._basicInforData = Basic.sortObjectByArray(this._data, this._basicInforFields);
    this._detailInforData = Basic.diffenceBetweenObjects(this._data, this._basicInforData);
    //format data to accept null layerfields
    for (const [key, value] of Object.entries(this._basicInforData)) {
      this._basicInforData[key] = {
        value: value,
        name: key
      }
      for (let field of layerFields) {
        if (key.toLowerCase() == field.code.toLowerCase()) {
          this._basicInforData[key] = {
            value: value,
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType,
          }
        }
        if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP") delete this._basicInforData[key];
      }
    }

    for (const [key, value] of Object.entries(this._detailInforData)) {
      this._detailInforData[key] = {
        value: value,
        name: key
      }
      for (let field of layerFields) {
        if (key.toLowerCase() == field.code.toLowerCase()) {
          this._detailInforData[key] = {
            value: value,
            name: field.name,
            seqNumber: field.seqNum,
            dataType: field.dataType,
          }
        }
        if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP") delete this._detailInforData[key];
      }
    }
  }

  checkNotSharingZoningFields(layerFields: LayerFieldsModel[]) {
    //format data to accept null layerfields
    if (this._zoningInfoData) {
      for (const [key, value] of Object.entries(this._zoningInfoData)) {

        this._zoningInfoData[key] = {
          value: value,
          name: key
        }
        for (let field of layerFields) {
          if (key.toLowerCase() == field.code.toLowerCase()) {
            this._zoningInfoData[key] = {
              value: value,
              name: field.name,
              seqNumber: field.seqNum
            }
          }
          if (key.toLowerCase() == field.code.toLowerCase() && field.allowShare === 0 && this._currentRole === "LGSP") delete this._zoningInfoData[key];
          if (!this.checkNotShowingField(field.code)) {
            delete this._zoningInfoData[field.code.toLowerCase()];
          }
        }
      }
    }

  }
  //#endregion

  //#region Dictionary for Popup Key
  orderBySeqNumber = (old, nw) => {
    if (old.value.seqNumber > nw.value.seqNumber) {
      return 1
    } else {
      return -1
    }
  }
  //#endregion

  //#region call & listen event
  open(title: string, data: object, code: string, subCode: string, parentPlaCode?: string) {
    this.isHiddenPopup = false;
    this._title = "" + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;
    this._isShowZoningInfor = true;
    this.getLayerFields(this._layerCode, this._layerSubCode);

    this.currentLayer = this.getCurrentLayerForPopup(this._layerCode, this._layerSubCode);
    const res: any = this._data;
    switch (code) {
      case "ITPIndustrialClusterDetail":
        this.loadDataIndustrialClusters(res.industrialClustersCode);
        break;

      case "ITPIndustrialParkDetail":
        this.loadDataIndustrialParks(res.industrialParksCode);
        break;

      case "ITPMarketDetail":
        this.loadDataMarket(res.marketsCode);
        break;

      case "ITPSuperMarketDetail":
        this.loadDataSuperMarket(res.superMarketCode);
        break;

      case "ITPMallDetail":
        this.loadDataMall(res.mallCode);
        break;

      case "ITPBusinessLPGDetail":
        this.loadDataLpg(res.businessLPGCode);
        break;

      case "ITPPetrolDetail":
        this.loadDataPetrol(res.petrolsCode);
        break;

      case "ITPElectricityEnergyDetail":
        this.loadElectricityEnergy(res.electricityAndEnergyCode);
        break;

      case "ITPLogisticDetail":
        this.loadLogisticService(res.logisticsServiceCode);
        break;

      case "ITPFoodDetail":
        this.loadFood(res.foodCode);
        break;

      case "ITPMiningMineralDetail":
        this.loadMiningMineral(res.miningAndMineralCode);
        break;

      case "ITPMechMetalDetail":
        this.loadMechMetal(res.mechanicalAndMetallurgicalCode);
        break;

      case "ITPTradeSectorDetail":
        this.loadTradeSector(res.tradeSectorCode);
        break;

      case "ITPChemistryExplosiveDetail":
        this.loadChemistryExplosive(res.chemistryAndExplosivesCode);
        break;

      default:
        break;
    }
  }

  close() {
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.onClose.emit();
  }

  checkType(value) {
    return typeof value;
  }

  openInfoModal(title: string, data: any) {
    this.popupExtend.open(title, data);
  }

  checkNotShowingField(field: string) {
    if (this._notShowingFields.includes(field.toLowerCase())) return false;
    else return true;
  }

  openDeleteModal() {
    this.title = "popup-info-modal-confirm_delete_title";
    this.subTitle = "popup-info-modal-confirm_delete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(this._data);
  }

  deleteFeature($event) {
    this.onDeleteFeature.emit({
      layer: {
        code: this._layerCode,
        subCode: this._layerSubCode
      },
      data: $event
    });

    this.deleteModal.close();
    this.close();
  }

  // deleteFeature_old($event) {
  //   try {
  //     this.mapService.deleteFeatureFromLayer(this._layerCode, this._layerSubCode, $event.id).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.toast.success(this.translate.instant("popup-info-modal-delete_success"));
  //         // remove modal and popup
  //         this.deleteModal.close();
  //         this.close();
  //         // publish add success to Main Component
  //         this.onDeleteFeature.emit({
  //           code: this._layerCode,
  //           subCode: this._layerSubCode
  //         })
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       this.toast.error(error.message);
  //     })
  //   } catch (error) {
  //     this.toast.error(error.message);
  //   }
  // }

  updateFeature() {
    let layer = {
      name: this._title,
      code: this._layerCode,
      subCode: this._layerSubCode
    } as LayerEditorModel;

    this.onUpdateFeature.emit({
      layer: layer,
      data: this._data
    });
  }
  //#endregion

  //#region change form size
  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
  }

  toggleZoningInfor() {
    this._isShowZoningInfor = !this._isShowZoningInfor;
  }

  tooglePopupSize() {
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  headerClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
  //#endregion

  //#region load planing data info
  // get industrical cluster by stage planning
  loadDataIndustrialClusters(code) {
    try {
      this.industrialClustersService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPIndustrialCluster', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataIndustrialParks(code) {
    try {
      this.industrialParksService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPIndustrialPark', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataMarket(code) {
    try {
      this.marketService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPMarket', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataSuperMarket(code) {
    try {
      this.supermarketService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPSuperMarket', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataMall(code) {
    try {
      this.mallService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPMall', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataLpg(code) {
    try {
      this.lpgService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPLpg', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadDataPetrol(code) {
    try {
      this.petrolService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPPetrol', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadElectricityEnergy(code) {
    try {
      this.elecEnergyService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPElectricityAndEnergy', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadLogisticService(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPLogistic', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadFood(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPFood', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadMiningMineral(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPMiningMineral', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadChemistryExplosive(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPChemistryExplosive', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadTradeSector(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPTradeSector', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  loadMechMetal(code) {
    try {
      this.logisticService.getList("", "", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let res: any;
          res = result.data.filter(item => item.code === code);
          this._zoningInfoData = res[0];
          this.getLayerFields('ITPMechMetal', this._layerSubCode, 1);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      });
    } catch (error) {
      this.toast.error(error.message);
    }
  }
  //#endregion

  actionPopupExtend($event) {
  }

  handleShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    const message = this.translate.instant('global_share_copy_link_success');
    this.toast.success(message);
  }

}


