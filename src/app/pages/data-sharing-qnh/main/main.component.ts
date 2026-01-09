import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ObjFieldListComponent } from '@app/pages/data-sharing/obj-field-list/obj-field-list.component';
import { UpdateNameComponent } from '@app/pages/data-sharing/update-name/update-name.component';
import { MapComponent } from '../map/map.component';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { MainService } from '@app/core/services/main/main.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
})
export class MainComponent implements OnInit {
  //#region Binding

  @ViewChild(MapComponent) _map: MapComponent;
  @ViewChild(ObjFieldListComponent) _objFieldListComp: ObjFieldListComponent;
  @ViewChild(UpdateNameComponent) _updateFieldNameModal: UpdateNameComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //url
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  currentUrl: string = window.location.pathname;
  searchKey: string = '';
  //pagination
  pageSize: number = 10;
  page: number = 1;
  //data
  listLayers: LayerListModel[] = [];
  selectedBaseLayerId: string;

  set selectedLayers(value: LayerListModel[]) {
    this._selectedLayers = value;
    this._checkedAll = this._selectedLayers.length === this.listLayers.length;
    this._map.handleToggleLayers(
      value,
      this.selectedState,
      this.selectedBaseLayerId
    );
  }
  get selectedLayers() {
    return this._selectedLayers;
  }
  private _selectedLayers: LayerListModel[] = [];

  selectedLayer: LayerListModel;
  selectedLayerId: string = '';
  regions: any[] = [];
  selectedRegion: any;
  wards: any[] = [];
  selectedWard: any;

  set checkedAll(value: boolean) {
    this.selectedLayers = value ? [...this.listLayers] : [];
    if (!value) {
      this.selectedLayer = undefined;
      this.selectedLayerId = undefined;
      this.publishData(this.selectedLayer);
      this.changeUrl();
    }
    this._checkedAll = value;
  }
  get checkedAll() {
    return this._checkedAll;
  }
  private _checkedAll: boolean = false;

  stateOptions: any[] = [
    { label: 'Toàn tỉnh', value: 'all' },
    { label: 'Xã/Phường', value: 'ward' },
    { label: 'Khu vực', value: 'region' },
  ];
  selectedState: string = 'all';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _layerListService: LayerListService,
    private _toastrService: ToastrService,
    private _administrativeUnitService: AdministrativeUnitService,
    private _mainService: MainService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.page = data.page ? data.page : 1;
      this.selectedLayerId = data.layerId ? data.layerId : '';
      if (this.selectedLayerId) {
        this._loadDetail(this.selectedLayerId);
      }
    });
    this._loadWards();
    this._loadRegions();
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadData(this.searchKey);
  }

  //#endregion

  //#region Events

  handleSelectBaseLayer($event: any) {
    this.selectedBaseLayerId = $event.id;
    const feature = this._map.selectBaseLayer(
      this.selectedState,
      this.selectedBaseLayerId
    );
    this._map.groupMarkerByRegion(
      this.selectedState,
      feature,
      this.selectedLayers
    );
    this._map.closePopupData();
  }

  handleSelectState($event: any) {
    this.selectedBaseLayerId =
      $event === 'ward' ? this.selectedWard?.id : this.selectedRegion?.id;
    const feature = this._map.selectBaseLayer($event, this.selectedBaseLayerId);
    this._map.groupMarkerByRegion(
      this.selectedState,
      feature,
      this.selectedLayers
    );
    this._map.closePopupData();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this._loadData(this.searchKey);
  }

  handleChangePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  handleSelect(layer: LayerListModel) {
    const selectedLayer = this.selectedLayers.find(
      (selectedLayer) => selectedLayer.code === layer.code
    );
    if (!selectedLayer) {
      this.selectedLayers = [...this.selectedLayers, layer];
      this.selectedLayer = layer;
      this.publishData(this.selectedLayer); // pub - sub between Main & Map Component //
      this.selectedLayerId = layer.id;
      this.changeUrl();
      return;
    }
    if (!this.checkActiveLayerlist(layer)) {
      this.selectedLayer = layer;
      this.publishData(this.selectedLayer); // pub - sub between Main & Map Component //
      this.selectedLayerId = layer.id;
      this.changeUrl();
      return;
    }
    this.selectedLayers = this.selectedLayers.filter(
      (selectedLayer) => selectedLayer.code !== layer.code
    );
    this.selectedLayer = undefined;
    this.publishData(this.selectedLayer); // pub - sub between Main & Map Component //
    this.selectedLayerId = undefined;
    this.changeUrl();
  }

  handleSelectOnMap(layer: LayerListModel) {
    const selectedLayer = this.selectedLayers.find(
      (selectedLayer) => selectedLayer.code === layer.code
    );
    if (!selectedLayer) return;
    this.selectedLayer = selectedLayer;
    this.selectedLayerId = selectedLayer.id;
    this._objFieldListComp.onSubscribeSelectedLayer(selectedLayer);
    this.changeUrl();
  }

  //#endregion

  //#region Remote

  private _loadData(searchKey: string) {
    this._layerListService
      .getListByFuncCode(
        [FuncModuleCode.FMITDA, FuncModuleCode.FMITDE].join(','),
        'asc',
        'funcModuleCode',
        searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.listLayers = result.data as LayerListModel[];
            if (this.checkedAll) this.selectedLayers = this.listLayers;
            this.changeUrl();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _loadDetail(id) {
    this._layerListService.getListDetail(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.selectedLayer = result.data as LayerListModel;
          this.publishData(this.selectedLayer);
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _loadWards() {
    const provinceId = CacheAll.getCookie(CacheConst.PROVINCE_ID);
    this._administrativeUnitService
      .getWardByProvinceId(provinceId, 'name', 'asc', '')
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.wards = result.data;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      });
  }

  private _loadRegions() {
    const provinceId = CacheAll.getCookie(CacheConst.PROVINCE_ID);
    this._mainService.loadRegions(provinceId).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code === 0) {
        this.regions = result.data;
      } else {
        if (!this._authService.checkInvalidResponse(result))
          this._toastrService.error(result.message);
      }
    });
  }

  //#endregion

  //#region Operators

  changeUrl() {
    // let data = [{
    //   key: "layerId",
    //   value: this.selectedLayerId
    // },{
    //   key: "searchKey",
    //   value: this.ll_searchKey
    // },{
    //   key: "page",
    //   value: this.ll_page
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(this.currentUrl, data);
    // this.basicService.setParamsURL({
    //   layerId: this.selectedLayerId,
    //   page: this.ll_page,
    //   searchKey: this.ll_searchKey,
    // });
  }

  checkActiveLayerlist(layer: LayerListModel) {
    if (this.selectedLayer) {
      if (layer.subCode) {
        if (
          this.selectedLayer.code === layer.code &&
          this.selectedLayer.subCode === layer.subCode
        )
          return true;
        else return false;
      } else {
        if (this.selectedLayer.code === layer.code) return true;
        else return false;
      }
    } else return false;
  }

  publishData(layer: LayerListModel) {
    this._map.subscribeMultiple(layer, this.selectedLayers);
    this._objFieldListComp.onSubscribeSelectedLayer(layer);
  }

  //#endregion
}
