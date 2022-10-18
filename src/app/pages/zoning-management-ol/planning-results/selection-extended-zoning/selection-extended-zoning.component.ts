import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'selection-extended-zoning',
  templateUrl: './selection-extended-zoning.component.html',
  styleUrls: ['./selection-extended-zoning.component.scss']
})
export class SelectionExtendedZoningComponent implements OnInit {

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

  constructor(private authService: AuthService, 
      public routerService: Router,
      public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService, public layerListService:LayerListService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.page = data.page ? data.page : 1;
      })
    }

  ngOnInit(): void {
    this.loadData(this.searchKey);
  }

  changeUrl(){
    // let currentUrl = window.location.pathname;
    // let data = [{
    //   key: "searchKey",
    //   value: this.searchKey
    // },{
    //   key: "page",
    //   value: this.page
    // }] as ChangeURLModel[];
    // this.basicService.replaceUrlParams(currentUrl, data);

    this.routerService.navigate(
      [],  // Remain on current route
      {
      relativeTo: this.activatedRoute,
      queryParams: {
        page: this.page,
        searchKey: this.searchKey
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

  loadData(searchKey){
    try {
      this.layerListService.getListByFuncCode("FMITDP", "asc", "name", searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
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
    this.onSelectedExtendedClass.emit(data);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.changeUrl();
    this.loadData(this.searchKey);
  }

}
