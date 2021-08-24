import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { MapService } from '@core/map/services/map.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
//import { PopupConfig } from '@app/pages/zoning-management/shared/configs/pop';
import { Basic } from '@app/core/lib/basic';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { AuthService } from '@core/services/auth/auth.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { LayerListModel } from '@shared/models/layerlist.model';

@Component({
  selector: 'app-popup-data-ward',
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
  /********************************
   **Component hiển thị giao diện**
   **popup cho các lớp dữ liệu*****
   ********************************/
  //permission
  _isAdmin: boolean = false;
  _currentRole: string = "";
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  listLayers: LayerListModel[] = [];
  currentLayer: LayerListModel;
  //popup
  _data: any = {};
  _title: string = "";
  _dic: LayerFieldsModel[] = [];
  _sortDic: LayerFieldsModel[] = [];
  _layerCode: string = "";
  _layerSubCode: string = "";
  //_basicInforFields: string[] = PopupConfig.basicInforFields;
  //_notShowingFields: string[] = PopupConfig.notShowingFields;
  _basicInforData: object;
  _detailInforData: object;

  _isShowBasicInfor: boolean = true;
  _isShowDetailInfor: boolean = true;
  _isMinimizePopup: boolean = false;

  //@Input() position: string;
  position: string = 'top-right';

  @Output() onClose = new EventEmitter<object>();
  //@ViewChild(PopupExtendComponent) popupExtend;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;

  constructor(public translate: TranslateService, private pubSubService: PubSubService, private fieldsDicService: FieldsService,
    private mapService: MapService, private toast: ToastrService, private layerListService: LayerListService, private authService: AuthService,
    private userPermService: UserPermissionService) {
  }

  ngOnInit(): void {
    //check permission
    this._isAdmin = this.authService.isAdmin();
    this._currentRole = this.authService.getCurrentRole();
    this.loadData();

    //if (!PopupConfig.position.includes(this.position)) this.position = 'top-left';
  }

  loadData() {
    try {
      this.layerListService.getList("").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listLayers = result.data as LayerListModel[];
          // for (let layer of this.listLayers) {
          //   if (!this.checkPermission(layer, this._permissionType)) this.listLayers = Basic.removeObj(this.listLayers, layer);
          // }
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

  getCurrentLayerForPopup(code: string, subCode: string) {
    for (let item of this.listLayers) {
      if (item.code === code && item.subCode === subCode) return item;
    }
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type)
  }

  //#region sort original when show data
  originalOrder() {
    return 0;
  }
  //#endregion

  open(title: string, data: object, code: string, subCode: string) {
    this.isHiddenPopup = false;
    this._isMinimizePopup = false;

    this._title = "" + title;
    this._data = data;
    this._layerCode = code;
    this._layerSubCode = subCode;
    this._isShowBasicInfor = true;
    this._isShowDetailInfor = true;

    this.currentLayer = this.getCurrentLayerForPopup(this._layerCode, this._layerSubCode);
  }

  close() {
    this.isHiddenPopup = true;
    this.pubSubService.onClosedPopupData();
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
}


