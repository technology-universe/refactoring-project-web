import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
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
  selectedLayerCode: string = "";
  selectedLayerSubCode: string = "";
  selectedLayerData: any = [];
  selectedLayerUrl: string = "";
  layerAttributes: LayerFieldsModel[] = [];


  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.ll_searchKey = data.searchKey ? data.searchKey : "";
        this.selectedLayerCode = data.layerCode ? data.layerCode : "";
        this.selectedLayerSubCode = data.layerSubCode ? data.layerSubCode : "";
        if (this.selectedLayerCode) this.la_getList(this.selectedLayerCode, this.selectedLayerSubCode);
      })
    }

  ngOnInit(): void {
    this.ll_loadData(this.ll_searchKey);
  }

  //#region Global Func
  changeUrl(){
    let data = [{
      key: "searchKey",
      value: this.ll_searchKey
    },{
      key: "layerCode",
      value: this.selectedLayerCode
    },{
      key: "layerSubCode",
      value: this.selectedLayerSubCode
    }] as ChangeURLModel[];

    this.basicService.replaceUrlParams(this.currentUrl, data);
  }

  checkActiveLayerlist(layer: LayerListModel){
    if (layer.subCode) {
      if (this.selectedLayerCode == layer.code && this.selectedLayerSubCode == layer.subCode) return true;
      else return false;
    } else {
      if (this.selectedLayerCode == layer.code) return true;
      else return false;
    }
  }
  //#endregion

  //#region layerlist
  ll_loadData(searchKey: string){
    this.ll_searchKey = searchKey;
    try {
      this.layerListService.getList(searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
        } else {
          this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
    this.changeUrl();
  }

  ll_onSelect(layer: LayerListModel){
    this.selectedLayerCode = layer.code;
    this.selectedLayerSubCode = layer.subCode;
    this.selectedLayerUrl = layer.layerUrl;
    this.la_page = 1;
    this.changeUrl();
    this.la_getList(this.selectedLayerCode, this.selectedLayerSubCode);
  }

  ll_search($event){
    this.ll_searchKey = $event.search_string;
    this.changeUrl();
    this.ll_loadData(this.ll_searchKey);
  }
  //#endregion

  //#region  layer attributes - la
  la_getList(layerCode: string, layerSubCode: string) {
    try {
      this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayerData = {
            layerCode: this.selectedLayerCode,
            layerSubCode: this.selectedLayerSubCode,
            layerUrl: this.selectedLayerUrl,
            data: result.data
          };
          this.layerAttributes = result.data as LayerFieldsModel[]
        } else {
          this.toast.error(result.message);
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
    // this.changeUrl();
    // this.ll_loadData(this.ll_page, this.sort, this.sortBy, this.ll_searchKey);
  }

  la_onCheck(attributes: string, isCheck: boolean){
    console.log(attributes + "is sharing:" + isCheck)
  }

  la_onCheckAll(isCheck: boolean){
    console.log(isCheck)
  }

  //#endregion
}
