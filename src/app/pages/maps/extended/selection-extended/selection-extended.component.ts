import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'selection-extended',
  templateUrl: './selection-extended.component.html',
  styleUrls: ['./selection-extended.component.scss']
})
export class SelectionExtendedComponent implements OnInit {
  @Output() onSelectedExtendedClass = new EventEmitter<ObjClassEvent>();

  listLayers: LayerListModel[] = [];
  
  selectedLayerId: string = "";
  selectedLayer: LayerListModel;

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "asc";
  sortBy: string = "name";

  constructor(private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService, public layerListService:LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.searchKey = data.searchKeyIndex ? data.searchKey : "";
        this.page = data.pageIndex ? data.pageIndex : 1;
        this.selectedLayer = {
          code: data.code ? data.code : "",
          subCode: data.subCode ? data.subCode : ""
        } as LayerListModel;
      })
    }

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "searchKeyIndex",
      value: this.searchKey
    },{
      key: "pageIndex",
      value: this.page
    },{
      key: "code",
      value: this.selectedLayer ? this.selectedLayer.code : ""
    },{
      key: "subCode",
      value: this.selectedLayer ? this.selectedLayer.subCode : ""
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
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

  loadData(searchKey){
    try {
      this.layerListService.getListByFuncCode("FMITDE", "asc", "name", searchKey).subscribe(rs => {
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

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  onSelect(layer: LayerListModel){
    this.selectedLayer = layer;
    this.selectedLayerId = layer.id;
    //publish event
    let data = {
      objClass: this.selectedLayer
    } as ObjClassEvent;
    this.changeUrl();
    this.onSelectedExtendedClass.emit(data);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData(this.searchKey);
  }

}
