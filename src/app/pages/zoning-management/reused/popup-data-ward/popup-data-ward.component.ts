import { Component, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { AuthService } from '@core/services/auth/auth.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LayerListModel } from '@shared/models/layerlist.model';
import { IndustrialClustersDetailService } from '../../shared/services/industrial-clusters-detail.service';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';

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

  //#region variable constant
  @Output() onClose = new EventEmitter<object>();
  @Output() onSelectLocation = new EventEmitter<object>();
  @Output() onAction = new EventEmitter<object>();
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  //popup
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _basicInforData: object;
  _detailInforData: object;
  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;
  position: string = 'top-right';
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  widgetChose: string;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  // disctric and ward data
  listDistrictCodes: DistrictModel[] = [];
  listWardCodes: WardModel[] = [];
  districtCode: string = "";
  wardCode: string = "";
  addingData: any;
  isAddingFeature: boolean = false;
  //#endregion

  constructor(public translate: TranslateService, private pubSubService: PubSubService, public industrialClustersDetailService: IndustrialClustersDetailService,
    private toast: ToastrService, private authService: AuthService) {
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
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;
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
  }

  checkType(value) {
    return typeof value;
  }

  toggleBasicInfor() {
    this._isShowBasicInfor = !this._isShowBasicInfor;
  }

  toggleDetailInfor() {
    this._isShowDetailInfor = !this._isShowDetailInfor;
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
          this.listDistrictCodes = result.data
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

  getAllWard() {
    try {
      this.industrialClustersDetailService.getWardByProvice(74).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listWardCodes = result.data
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

  getWard(districtCode: any) {
    if (districtCode) {
      try {
        this.industrialClustersDetailService.getWard(districtCode).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listWardCodes = result.data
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
    })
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


