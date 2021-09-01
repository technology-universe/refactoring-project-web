import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CriteriaConfigService } from '../../shared/services/criteria-config.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ObjTypeModel, ObjClassEvent } from '../../shared/models/criteria-config.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss']
})
export class ObjClassSelectionComponent implements OnInit {
  @Output() onSelectedObjClass = new EventEmitter<ObjClassEvent>();

  listLayers: LayerListModel[] = [];
  
  selectedLayerId: string = "";
  selectedLayer: LayerListModel;
  selectedCriteria: string = "";

  listObjTypes: ObjTypeModel[] = [];
  listCriterias: ObjTypeModel[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService, 
    private criteriaConfigService: CriteriaConfigService, public layerListService:LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.page = data.page ? data.page : 1;
        // this.selectedLayerId = data.layerId ? data.layerId : "";
        // if (this.selectedLayerId) {
        //   this.getDetail(this.selectedLayerId)
        // }
      })
    }

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
    //   key: "layerId",
    //   value: this.selectedLayerId
    // },{
      key: "searchKey",
      value: this.searchKey
    },{
      key: "page",
      value: this.page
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

  getDetail(id){
    try {
      this.layerListService.getListDetail(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.selectedLayer = result.data as LayerListModel;
          // this.publishData(this.selectedLayer);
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

  changePage($event) {
    this.page = $event as number;
    this.changeUrl();
  }

  onSelect(layer: LayerListModel){
    this.selectedLayer = layer;
    this.selectedLayerId = layer.id;
    this.changeUrl();
    //publish event
    let data = {
      objClass: this.selectedLayer
    } as ObjClassEvent;
    this.onSelectedObjClass.emit(data);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData(this.searchKey);
  }

  publishEvent(data: LayerListModel){

  }

}
