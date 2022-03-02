import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Component({
  selector: 'app-extended',
  templateUrl: './extended.component.html',
  styleUrls: ['./extended.component.scss']
})
export class ExtendedComponent implements OnInit {
  listLayers: LayerListModel[] = [];

  _permissionViewType: PermissionType = PermissionType.view;

  constructor(private authService: AuthService, private router: Router, private layerListService:LayerListService, public toast: ToastrService, 
    public translate: TranslateService, private userPermService: UserPermissionService) {
  }

  ngOnInit(): void {
    this.loadData();
  }

  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }

  loadData(){
    try {
      this.layerListService.getListByFuncCode("FMITDE", "asc", "name", "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          for (let layer of this.listLayers) {
            if (!this.checkPermission(layer, this._permissionViewType)) this.listLayers = Basic.removeData(this.listLayers, layer);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    } catch (error) {
      this.toast.error(error.message);
    }
  }

  viewDetail(layer: LayerListModel){
    this.router.navigate([`${SystemRoutingEnum.DATA_MANAGEMENT}/extended/` + layer.code], {queryParams: {}});
  }
}
