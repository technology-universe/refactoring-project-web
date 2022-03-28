import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, LayerFieldsModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { MapService } from '@core/map/services/map.service';
import { LayerEditorModel } from "@shared/models/layerlist.model";
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';

@Component({
  selector: 'history-viewer',
  templateUrl: './history-viewer.component.html',
  styleUrls: ['./history-viewer.component.scss']
})
export class HistoryViewerComponent implements OnInit {
  _widgetSize: string = "md";

   scrollbarBody: PerfectScrollbarConfigInterface =  {};

   isHiddenSearchWidget: boolean = true;
   isSearchAttributes: boolean = true;
   
   listLayers: LayerListModel[] = [];
   selectedLayer: LayerListModel;

   isSearching: boolean = false;
   // Search Attributes
   searchKey: string = "";
   searchKeyForDownload: string = "";
   selectboxTitle: string = "search-widget-selectbox_title";

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private layerListService: LayerListService,
    private toast:ToastrService, private mapService: MapService, private authService: AuthService) { 
  }
 
  ngOnInit(): void {
     this.loadData();
  }
  //#region Main Func
  loadData(){
    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  toggleWidgetSize(size: string) {
    this._widgetSize = size;
  }

  onSelectLayer( $event){
    
  }

  submitSearch(){

  }

  //#endregion

}
