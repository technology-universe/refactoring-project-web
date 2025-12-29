import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { AuthService } from '@core/services/auth/auth.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
//import { LayerListModel } from '@shared/models/layerlist.model';
import {
  DistrictModel,
  WardModel,
} from '@app/pages/category/shared/models/administrative-unit.model';
import { IndustrialClustersDetailService } from '../../shared/services/industrial-clusters-detail.service';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { AdministrativeUnitService } from '@app/pages/category/shared/services/administrative-unit.service';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
// import { DistrictWardModel } from '@app/pages/zoning-management-ol/shared/models/district-ward.model';

@Component({
  selector: 'popup-data-ward',
  templateUrl: './popup-data-ward.component.html',
  styleUrls: ['./popup-data-ward.component.scss'],
  animations: [
    trigger('popupAnimations', [
      transition(':enter', [
        style({ transform: 'translateY(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateY(0%)' })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateY(-100%)' })),
      ]),
    ]),
  ],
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
  _currentRole: string = '';
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  //popup
  _isMinimizePopup: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  position: string = 'top-right';
  isHiddenPopup: boolean = true;
  // disctric and ward data
  listWardCodes: WardModel[] = [];
  wardCode: string = '';
  addingData: any;
  isAddingFeature: boolean = false;
  // other widget call
  widgetChose: string;
  //#endregion

  constructor(
    private pubSubService: PubSubService,
    private authService: AuthService,
    public industrialClustersDetailService: IndustrialClustersDetailService,
    private toast: ToastrService,
    private administrativeService: AdministrativeUnitService
  ) {}

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
  }

  //#region init form
  open($event) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;
    this.getAllWard();
    this.widgetChose = $event;
  }

  close() {
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
    this.isAddingFeature = false;
    this.addingData = null;
    this.wardCode = '';
    this.onClose.emit();

    this.onAction.emit({
      type: 'close',
      wardCode: this.wardCode,
      ward: this.listWardCodes.find((ward) => ward.code === this.wardCode),
      widget: this.widgetChose,
    });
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

  // getAllWard() {
  //   try {
  //     this.industrialClustersDetailService.getWardByProvice(74).subscribe(
  //       (rs) => {
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.listWardCodes = result.data;
  //         } else {
  //           if (!this.authService.checkInvalidResponse(result))
  //             this.toast.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this.toast.error(error.message);
  //       }
  //     );
  //   } catch (error) {
  //     this.toast.error(error.message);
  //   }
  // }

  // LẤY PHƯỜNG/XÃ
  getAllWard() {
    const provinceId = CacheAll.getCookie(CacheConst.PROVINCE_ID);
    this.administrativeService
      .getWardByProvinceId(provinceId, 'name', 'asc', '')
      .toPromise()
      .then(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWardCodes = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  getlocation() {
    this.onSelectLocation.emit();
  }

  onChangeWard(evt) {
    this.wardCode = evt;
    this.onAction.emit({
      type: 'changeWard',
      ward: this.wardCode,
    });
    // this.industrialClustersDetailService.wardCode = evt;
  }

  updateLocation() {
    this.onAction.emit({
      type: 'submit',
      wardCode: this.wardCode,
      widget: this.widgetChose,
    });
  }

  onAddingFeature(coord, dataDistWard) {
    if (coord !== '') {
      this.isAddingFeature = true;
      this.addingData = coord;
    }
    this.wardCode = dataDistWard.ward.code;
    this.getAllWard();
  }
  //#endregion
}
