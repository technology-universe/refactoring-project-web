import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';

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
  showingLayers: LayerListModel[] = [];
  allLayers: LayerListModel[] = [];
  selectedLayerCode: string = "";
  selectedLayerData: any = [];
  selectedLayerUrl: string = "";
  layerAttributes: string[] = [];


  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, public layerListService:LayerListService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.ll_page = data.page ? parseInt(data.page) : 1;
        this.ll_searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        this.selectedLayerCode = data.layerId ? data.layerCode : "";
        this.selectedLayerUrl = data.layerUrl ? data.layerUrl : "";
        if (this.selectedLayerCode) this.la_getList(this.selectedLayerCode);
      })

      
    }

  ngOnInit(): void {
    this.ll_loadData(this.ll_page, this.sort, this.sortBy, this.ll_searchKey);
  }

  //#region Global Func
  changeUrl(){
    let data = [{
      key: "page",
      value: this.ll_page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.ll_searchKey
    },{
      key: "layerCode",
      value: this.selectedLayerCode
    },{
      key: "layerUrl",
      value: this.selectedLayerUrl
    }] as ChangeURLModel[];

    this.basicService.replaceUrlParams(this.currentUrl, data);
  }
  //#endregion

  //#region layerlist
  ll_loadData(page: number, sort: string, sortBy:string, searchKey: string){
    // try {
    //   this.layerListService.getListPagingLayers(page, sort, sortBy, searchKey).subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {
    //       this.changeUrl();
    //       this.ll_getList(searchKey);
    //       if (result.data.content) this.showingLayers = result.data.content as any[];
    //     } else {
    //       this.toast.error(result.message);
    //     }
    //   }, error => {
    //     this.toast.error(error.statusText);
    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }

    this.showingLayers = this.layerListService.getListPagingLayers(page, sort, sortBy, searchKey);
    this.changeUrl();
    this.ll_getList(searchKey);
  }

  ll_getList(searchKey: string) {
    this.allLayers = this.layerListService.getListLayers(searchKey);
  }

  ll_onSelect(layer){
    this.selectedLayerCode = layer.code;
    this.selectedLayerUrl = layer.layerUrl;
    this.la_page = 1;
    this.changeUrl();
    this.la_getList(this.selectedLayerCode);
  }

  ll_changePage($event){
    console.log($event)
  }

  ll_search($event){
    this.ll_searchKey = $event.search_string;
    this.changeUrl();
    this.ll_loadData(this.ll_page, this.sort, this.sortBy, this.ll_searchKey);
  }
  //#endregion

  //#region  layer attributes - la
  la_getList(layerCode: string) {
    try {
      this.layerListService.getLayerAttributes(layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.length > 0) { 
            this.layerAttributes = Object.keys(result.data[0]);
          }
          this.selectedLayerData = {
            layerCode: this.selectedLayerCode,
            layerUrl: this.selectedLayerUrl,
            data: result.data
          };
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
