import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { MapComponent } from '../map-ol/map.component';
import { UpdateNameComponent } from '../update-name/update-name.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ObjFieldListComponent } from '../obj-field-list/obj-field-list.component';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  @ViewChild(MapComponent) _map;
  @ViewChild(ObjFieldListComponent) _objFieldListComp;
  @ViewChild(UpdateNameComponent) _updateFieldNameModal;
  //url
  sort: string = "desc";
  sortBy: string = "createdAt";
  currentUrl: string = window.location.pathname;
  ll_searchKey: string = "";
  la_searchKey: string = "";
  //pagination
  pageSize: number = 10;
  ll_page: number = 1;
  //data
  listLayers: LayerListModel[] = [];

  selectedLayer: LayerListModel;
  selectedLayerId: string = "";

  constructor(public authService: AuthService, public routerService: Router ,  public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.ll_searchKey = data.searchKey ? data.searchKey : "";
        this.ll_page = data.page ? data.page : 1;
        this.selectedLayerId = data.layerId ? data.layerId : "";
        if (this.selectedLayerId) {
          this.ll_getDetail(this.selectedLayerId)
        }
      })
    }

  ngOnInit(): void {
    this.ll_loadData(this.ll_searchKey);
  }

  //#region Global Func
  changeUrl(){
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

    this.routerService.navigate(
      [],  // Remain on current route
      {
        relativeTo: this.activatedRoute,
        queryParams: {
          layerId: this.selectedLayerId,
          page: this.ll_page,
          searchKey: this.ll_searchKey
        },
        queryParamsHandling: 'merge'  // Merge new params with existing params
      })
  }

  checkActiveLayerlist(layer: LayerListModel){
    if (this.selectedLayer) {
      if (layer.subCode) {
        if (this.selectedLayer.code == layer.code && this.selectedLayer.subCode == layer.subCode) return true;
        else return false;
      } else {
        if (this.selectedLayer.code == layer.code) return true;
        else return false;
      }
    } else return false;
  }

  publishData(layer: LayerListModel){
    this._map.subscribe(layer);
    this._objFieldListComp.onSubscribeSelectedLayer(layer);
  }

  //#endregion

  //#region layerlist
  ll_loadData(searchKey: string){
    // FMITDE,
    this.layerListService.getListByFuncCode("FMITDA", "asc", "funcModuleCode", searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        this.changeUrl();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  ll_getDetail(id){
    this.layerListService.getListDetail(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.selectedLayer = result.data as LayerListModel;
        this.publishData(this.selectedLayer);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  ll_onSelect(layer: LayerListModel){
    this.selectedLayer = layer;
    this.publishData(this.selectedLayer); // pub - sub between Main & Map Component //
    this.selectedLayerId = layer.id;
    this.changeUrl();
  }

  ll_search($event){
    this.ll_page = 1;
    this.ll_searchKey = $event.search_string;
    this.changeUrl();
    this.ll_loadData(this.ll_searchKey);
  }

  ll_changePage($event) {
    this.ll_page = $event as number;
    this.changeUrl();
  }
  //#endregion
}
