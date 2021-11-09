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
   }

  ngOnInit(): void {

  }
  ngAfterViewInit(): void {
    this.activatedRoute.queryParams.subscribe(data => {
      this.selectionExtendedLayer.code = data.code ? data.code : "";
      this.selectionExtendedLayer.subCode = data.subCode ? data.subCode : "";
      if(this.selectionExtendedLayer.code) {
        this.publishSelectionExtendedObjClass({ objClass: this.selectionExtendedLayer } as ObjClassEvent);
      }
    })
  }
  onSelectedExtendedObjClass(data: ObjClassEvent){
    this.selectionExtendedLayer = data.objClass;
    console.log(this.selectionExtendedLayer);
    this.publishSelectionExtendedObjClass(data);
  }
  publishSelectionExtendedObjClass(data: ObjClassEvent) {
    this.isShowDataList = true;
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
