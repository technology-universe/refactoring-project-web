import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PriceStabilizedGoodService } from '../../../shared/services/price-stabilized-good.service';
import { PriceStabilizedGoodModel } from '../../../shared/models/price-stabilized-good.model';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  allPriceStabilizedGoods: PriceStabilizedGoodModel[] = [];

  page: number = 1;
  pageSize: number = 10;

  searchKey: string = "";
  sortBy: string = 'code';
  sortOrder: string = 'asc';

  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;
  objClass: string = 'PriceStabilizedGoods'
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  _permissionCreateType: PermissionType = PermissionType.create;

  constructor(public authService: AuthService, private router: Router, private PriceStabilizedGoodService: PriceStabilizedGoodService,
    public toast: ToastrService, private routerService: Router,
    public translate: TranslateService, private hideCateSvc: HideCategoryService,
    private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey)
    // this.getCurrentObjClass();
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    if (!objClass.id) return false;
    return this.userPermService.checkPermission(objClass, type)
  }

  getCurrentObjClass() {
    try {
      this.userPermService.getObjClassByCode(this.objClass, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ObjClassModel[];
          for (let oc of data) {
            if (oc.code.toLowerCase() === this.objClass.toLowerCase()) {
              this.currentObjClass = oc;
              break;
            }
          }
          if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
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

  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.PriceStabilizedGoodService.getListShow(this.PriceStabilizedGoodService.userId, sortBy, sortOrder, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.allPriceStabilizedGoods = result.data;
          this.getCurrentObjClass();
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

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']

    this.searchData(this.sortBy, this.sortOrder, this.searchKey)
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/8/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/8/update', id], { queryParams: {} });
  }

  delete(id: string) {
    this.title = "category-ins-trade-sector-confirmdelete_title";
    this.subTitle = "category-ins-trade-sector-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event) {
    try {
      this.PriceStabilizedGoodService.delete($event).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));
          this.searchData(this.sortBy, this.sortOrder, this.searchKey)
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

    this.deleteModal.close();
  }

  hide() {
    this.routerService.navigate(['category/industry-and-trade/8/hide'], { queryParams: {} });
  }

  toggleHide(id: any) {
    let listHide = []
    let reqObjectData = {
      userId: this.hideCateSvc.userId,
      objectId: id,
      objClass: this.objClass
    }
    listHide.push(reqObjectData)

    // tạo mới
    this.hideCateSvc.create(listHide).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("hide-success"));
        this.searchData(this.sortBy, this.sortOrder, this.searchKey)
      }
      else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    })
  }
}
