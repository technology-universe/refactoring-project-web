import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ExtendedManagementService } from '../shared/services/extended-management.service';

@Component({
  selector: 'extended-management-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {
  @Output() onSelectionLayer = new EventEmitter<any>();
  @Output() onSelectionFeature = new EventEmitter<any>();

  @ViewChild("selectboxExtendedLayerId") _selectboxExtendedLayerId: SelectboxWSearchComponent;
  @ViewChild("selectboxDataLayerId") _selectboxDataLayerId: SelectboxWSearchComponent;

  listExtendedLayers: LayerListModel[] = [];
  listDataLayers: LayerListModel[] = [];
  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;

  isShowLoading: boolean = false;

  constructor(private layerListService: LayerListService, public authService: AuthService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public extMgntService: ExtendedManagementService) { }

  ngOnInit(): void {
    this.getListDataLayers();
    this.getListExtendedLayers();
    this.getListEnterprise();
  }

  getListExtendedLayers(){
    try {
      this.layerListService.getListByFuncCode("FMITDE", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listExtendedLayers = result.data as LayerListModel[];
          console.log(this.listExtendedLayers)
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

  getListDataLayers(){
    try {
      this.layerListService.getListByFuncCode("FMITDA", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDataLayers = result.data as LayerListModel[];
          console.log(this.listDataLayers)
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

  getListEnterprise(){
    try {
      this.extMgntService.getListBaseEnt("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          console.log(result.data)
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

  onSelectExtendedLayer($event){
    this.selectionExtendedLayer = $event.data;
    this.checkToPublishData();
  }

  onSelectDataLayer($event){
    this.selectionDataLayer = $event.data;
    this.checkToPublishData();
  }

  checkToPublishData(){
    if (this.selectionExtendedLayer.id && this.selectionDataLayer.id) {
      let data = {
        extendLayer: this.selectionExtendedLayer,
        dataLayer: this.selectionDataLayer
      };
      console.log(data)
      this.onSelectionLayer.emit(data);

    }
  }

}
