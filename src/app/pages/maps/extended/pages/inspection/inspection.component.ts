import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { ExtendedManagementService } from '../../shared/services/extended-management.service';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
@Component({
  selector: 'app-inspection',
  templateUrl: './inspection.component.html',
  styleUrls: ['./inspection.component.scss']
})
export class InspectionComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  constructor(private router: Router,
    private extMgntService: ExtendedManagementService,
    private extendedDataService: ExtendedDataService,
    private authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private userPermService: UserPermissionService) {
    this.loadObjFieldsData();
    this.loadObjClassData();
    this.getListData(this.layerCode, this.layerSubCode, this.searchKey, "");
  }

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  //
  public layerCode: string = "Inspection";
  public layerSubCode: string = "";

  public page: number = 1;
  public pageSize: number = 10;
  public sort: string = "asc";
  public sortBy: string = "code";
  public searchKey: string = "";
  public listData: any = [];
  public currentObjFields: LayerFieldsModel[] = [];  
  public currentLayer: LayerListModel = new LayerListModel;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  
  ngOnInit(): void {
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    console.log(this.searchKey);
    this.getListData(this.layerCode, this.layerSubCode, this.searchKey, "");
  }
  changePage($event) {
    this.page = $event as number;
    this.getListData(this.layerCode, this.layerSubCode, this.searchKey, "");
  }
  create() {
    this.router.navigate([`data-management/extended/${this.layerCode}/create`]);
  }
  detail(code: string, id: string = "") {
    this.router.navigate([`data-management/extended/${this.layerCode}/detail/${code}`],
      { queryParams: { id: id } });
  }
  update(id: string) {
    this.router.navigate([`data-management/extended/${this.layerCode}/update/${id}`]);
  }
  delete(id: string) {
    this.title = "extended-management-delete-title";
    this.subTitle = "extended-management-delete-confirm";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }
  submit(event) {
    this.deleteModal.close();
    try {
      this.extMgntService.deleteData(this.layerCode, this.layerSubCode, event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('mail-delete_success'));
          this.getListData(this.layerCode, this.layerSubCode, this.searchKey, "");
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  renderTableNameByCode(code: string) {
    let objField = new LayerFieldsModel;
    for (let field of this.currentObjFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    return objField.name;
  }
  viewMap(code: string) {
    this.router.navigate([`data-management/extended/map-viewer`, this.layerCode, code], { queryParams: { returnPage: this.page, returnSearch: this.searchKey } });
  }
  back() {
    this.router.navigate(["data-management/extended"]);
  }
  getListData(layerCode: string, layerSubCode: string, searchKey: string, code: string) {
    try {
      this.extMgntService.getListEnterprisesGroupCode(layerCode, layerSubCode, searchKey, code)
        .subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listData = result.data;
          } else {
            if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
          }
        }, error => {
          if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
        })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }
  loadObjFieldsData() {
    try {
      this.extendedDataService.getListObjFieldsByCode(this.layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentObjFields = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  loadObjClassData(){
    try {
      this.extendedDataService.getExtendedObjClassByCode(this.layerCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.currentLayer = result.data[0] as LayerListModel;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }
  formatToDate(dateTime: string) {
    const [date, time] = dateTime.split(' ');
    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }
  formatToTime(dateTime: string) {
    const [date, time] = dateTime.split(' ');
    const [year, month, day] = date.split('-');
    return `${time}`;
  }
}
