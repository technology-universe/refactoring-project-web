import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
//import { LayerListModel } from '@shared/models/layerlist.model';
import { IndustrialClustersDetailService } from '../../shared/services/industrial-clusters-detail.service';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
// import { DistrictWardModel } from '@app/pages/zoning-management/shared/models/district-ward.model';
import { MapService } from '../../shared/services/map.service';

@Component({
  selector: 'popup-data-ward',
  templateUrl: './popup-data-ward.component.html',
  styleUrls: ['./popup-data-ward.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' }))
      ])
    ])
  ]
})
export class PopupDataWardComponent implements OnInit {
  /**********************************************************************
   **Component hiển thị chọn quận/huyện phường/xã khi phân bổ quy hoạch**
   **********************************************************************/

  //#region variable golbal
  @Output() onClose = new EventEmitter<object>();
  @Output() onSelectLocation = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  //popup
  _isMinimizePopup: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  position: string = 'top-right';
  isHiddenPopup: boolean = true;
  // disctric and ward data
  listDistrictCodes: DistrictModel[] = [];
  listWardCodes: WardModel[] = [];
  districtCode: string = "";
  wardCode: string = "";
  addingData: any;
  isAddingFeature: boolean = false;
  // other widget call
  widgetChose: string;
  //#endregion

  constructor(public translate: TranslateService, private pubSubService: PubSubService, public industrialClustersDetailService: IndustrialClustersDetailService,
    private toast: ToastrService, private authService: AuthService, private mapService: MapService) {
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }

  //#region init form
  open($event) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this.getDistrict();
    this.getAllWard();
    this.widgetChose = $event;
  }

  close() {
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.isAddingFeature = false;
    this.addingData = null;
    this.wardCode = "";
    this.districtCode = "";
    this.onClose.emit();
    
    // this.onAction.emit({
    //   type: "submit",
    //   districtCode: this.districtCode,
    //   wardCode: this.wardCode,
    //   widget: this.widgetChose
    // });
  }

  checkType(value) {
    return typeof value;
  }

  tooglePopupSize() {
    this._isMinimizePopup = !this._isMinimizePopup;
  }

  headerClick() {
    if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
  }
  //#endregion

  //#region disctric & ward
  getDistrict() {
    try {
      this.industrialClustersDetailService.getDistrict().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listDistrictCodes = result.data;
          if (this.mapService.districtWard && this.mapService.districtWard !== null) {
            this.districtCode = this.mapService.districtWard.district.code;
          }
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

  getAllWard() {
    try {
      this.industrialClustersDetailService.getWardByProvice(74).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listWardCodes = result.data;
          if (this.mapService.districtWard && this.mapService.districtWard !== null) {
            this.wardCode = this.mapService.districtWard.ward.code;
          }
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

  getWard(districtCode: any) {
    if (districtCode) {
      try {
        this.industrialClustersDetailService.getWard(districtCode).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWardCodes = result.data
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
  }

  getlocation() {
    this.onSelectLocation.emit();
  }

  onChangeDistrict(evt) {
    this.onAction.emit({
      type: "changeDistrict",
      district: evt
    });
    // this.industrialClustersDetailService.districtCode = evt;
  }

  onChangeWard(evt) {
    this.onAction.emit({
      type: "changeWard",
      ward: evt
    });
    // this.industrialClustersDetailService.wardCode = evt;
  }

  updateLocation() {
    this.onAction.emit({
      type: "submit",
      districtCode: this.districtCode,
      wardCode: this.wardCode,
      widget: this.widgetChose
    });
  }

  onAddingFeature(coord, dataDistWard) {
    if (coord !== '') {
      this.isAddingFeature = true;
      this.addingData = coord;
      this.districtCode = dataDistWard.district.code;
      this.wardCode = dataDistWard.ward.code;
    } else {
      this.districtCode = dataDistWard.district.code;
      this.wardCode = dataDistWard.ward.code;
    }

  }
  //#endregion
}


