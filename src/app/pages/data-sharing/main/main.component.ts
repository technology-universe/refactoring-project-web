import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { MapComponent } from '../map/map.component';
import { UpdateNameComponent } from '../update-name/update-name.component';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  @ViewChild(MapComponent) _map;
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
  la_page: number = 1;
  //data
  listLayers: LayerListModel[] = [];

  selectedLayer: LayerListModel;
  selectedLayerId: string = "";
  layerAttributes: LayerFieldsModel[] = [];
  numberOfSharingAttrs: number = 0;
  isShowLoading: boolean = false;

  constructor(public authService: AuthService, public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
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
    let data = [{
      key: "layerId",
      value: this.selectedLayerId
    },{
      key: "searchKey",
      value: this.ll_searchKey
    },{
      key: "page",
      value: this.ll_page
    }] as ChangeURLModel[];

    this.basicService.replaceUrlParams(this.currentUrl, data);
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
  }
  //#endregion

  //#region layerlist
  ll_loadData(searchKey: string){
    try {
      this.layerListService.getList(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
    this.changeUrl();
  }

  ll_getDetail(id){
    try {
      this.layerListService.getListDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayer = result.data as LayerListModel;
          this.publishData(this.selectedLayer);
          this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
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

  ll_onSelect(layer: LayerListModel){
    this.selectedLayer = layer;
    this.publishData(this.selectedLayer); // pub - sub between Main & Map Component //
    this.selectedLayerId = layer.id;
    this.la_page = 1;
    this.changeUrl();
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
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

  //#region  layer attributes - la
  la_getList(layerCode: string, layerSubCode: string, searchKey: string) {
    try {
      this.isShowLoading = true;
      this.layerListService.getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey).subscribe(rs => {
        this.isShowLoading = false;
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerAttributes = result.data as LayerFieldsModel[];
          let sharingArr = [];
          this.layerAttributes.map(e => {
            if (e.allowShare == 1) sharingArr.push(e);
          })
          this.numberOfSharingAttrs = sharingArr.length;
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

  la_search($event){
    this.la_searchKey = $event.search_string;
    this.la_page = 1;
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
  }

  la_onCheck(fields: LayerFieldsModel, isCheck: boolean){
    this.la_changeAllowSharing(fields, isCheck, false, false)
  }

  la_onCheckAll(isCheck: boolean){
    for (const [i, fields] of this.layerAttributes.entries()) {
      if (i === this.layerAttributes.length - 1) {
        this.la_changeAllowSharing(fields, isCheck, true, true);
      } else {
        this.la_changeAllowSharing(fields, isCheck, true, false)
      }
    }
  }

  la_checkAllowShare(allowShare: number){
    if (allowShare == 1) return true;
    if (allowShare == 0) return false;
  }

  la_checkShareAll(){
    let result = this.layerAttributes.every(function (e) {
        return e.allowShare === 1;
    });
    return result;
  }

  la_changeAllowSharing(fields: LayerFieldsModel, isCheck: boolean, isAll: boolean, isLast: boolean){
    try {
      this.layerListService.updateSharingLayerField(fields.id, isCheck).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (!isAll) {
            if (isCheck) this.toast.success(this.translate.instant("data_sharing-sharing_field_success"));
            if (!isCheck) this.toast.success(this.translate.instant("data_sharing-disabled_sharing_field_success"));
            this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
          } else {
            if (isLast && isCheck) this.toast.success(this.translate.instant("data_sharing-sharing_all_fields_success"));
            if (isLast && !isCheck) this.toast.success(this.translate.instant("data_sharing-disabled_sharing_all_fields_success"));
            this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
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

  openUpdateFieldName(id: string){
    this._updateFieldNameModal.open(id);
  }

  onUpdateFieldNameSuccess(){
    this.la_getList(this.selectedLayer.code, this.selectedLayer.subCode, this.la_searchKey);
  }
  //#endregion
}
