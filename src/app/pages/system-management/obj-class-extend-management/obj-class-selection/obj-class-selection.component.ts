import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ObjTypeModel, ObjClassEvent } from '../../shared/models/criteria-config.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@app/core/services/main/main.service';


@Component({
  selector: 'obj-class-selection',
  templateUrl: './obj-class-selection.component.html',
  styleUrls: ['./obj-class-selection.component.scss']
})
export class ObjClassSelectionComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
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
  sort: string = "asc";
  sortBy: string = "name";

  constructor(private authService: AuthService, 
    public routerService: Router,
    private _mainService: MainService,
    public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService, 
    public layerListService:LayerListService, public translate: TranslateService) { 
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

    this.basicService.setParamsURL({
      page: this.page,
      searchKey: this.searchKey
    });
        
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
    this._mainService.getListObjClassV2ByFuncModuleCodes(null, 'name', 'asc', searchKey, 'FMITDA,FMITDE').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        if (this.listLayers[0]) {
          this.selectedLayer = this.listLayers[0];
          this.selectedLayerId = this.selectedLayer.id;
          let data = {
            objClass: this.selectedLayer
          } as ObjClassEvent;
          this.onSelectedObjClass.emit(data);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
    this.changeUrl();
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

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

}
