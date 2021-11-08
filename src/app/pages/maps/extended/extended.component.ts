import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel, ObjClassEvent } from '@shared/models/layerlist.model';
import { SelectionHeaderComponent } from './selection-header/selection-header.component';
import { DatalistExtendedComponent } from './datalist-extended/datalist-extended.component'
import { ActivatedRoute, Router, NavigationEnd } from "@angular/router";
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
@Component({
  selector: 'app-extended',
  templateUrl: './extended.component.html',
  styleUrls: ['./extended.component.scss']
})
export class ExtendedComponent implements OnInit {
  // @ViewChild(SelectionHeaderComponent) _selectionHeaderComponent: SelectionHeaderComponent;
  @ViewChild(DatalistExtendedComponent) _datalistExtendedComponent: DatalistExtendedComponent;
  selectionExtendedLayer: LayerListModel = new LayerListModel;
  selectionDataLayer: LayerListModel = new LayerListModel;
  selectionEnterprise: any = {id: ""};
  isShowDataList: boolean = false;
  listLayers: LayerListModel[] = [];
  constructor(private authService: AuthService, private router: Router, private activatedRoute: ActivatedRoute, 
    private layerListService:LayerListService, public toast: ToastrService,) {
    this.activatedRoute.paramMap.subscribe(data => {
      // this.selectionExtendedLayer.code = data.get("layerCode");
      // this.selectionExtendedLayer = data.objClass;
      // this.isShowDataList = true;
      // this.publishSelectionExtendedObjClass(data);
    })
   }

  ngOnInit(): void {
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
    // this.changeUrl();
  }
  onSelectedExtendedObjClass(data: ObjClassEvent){
    this.selectionExtendedLayer = data.objClass;
    // console.log(this.selectionExtendedLayer);
    this.isShowDataList = true;
    this.publishSelectionExtendedObjClass(data);
  }
  publishSelectionExtendedObjClass(data: ObjClassEvent) {
    switch(data.objClass.code){
      case "Inspection":
        this._datalistExtendedComponent.subscribeFromSelectionExtended(data);
        break;
      default:
        this._datalistExtendedComponent.subscribeFromSelectionExtended(data);
    }
    // this._selectionHeaderComponent.subscribeFromSelectionExtended(data);
  }
}
