import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { HideCategoryService } from '@app/pages/category/shared/services/hide-show.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { EnergyFieldModel } from '@app/pages/category/shared/models/energy-field.model';
import { EnergyFieldService } from '@app/pages/category/shared/services/energy-field.service';
import { environment } from '@env/environment';

@Component({
  selector: 'app-energyfield',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  listEnergyField: EnergyFieldModel[] = [];
  environment = environment;
  isShowLoading: boolean = true;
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
  currentObjClass: ObjClassModel = new ObjClassModel;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionDeleteType: PermissionType = PermissionType.delete;
  _permissionCreateType: PermissionType = PermissionType.create;

  constructor(public authService: AuthService, private router: Router, private energyFieldService: EnergyFieldService, 
        public toast: ToastrService, private routerService: Router, 
        public translate: TranslateService, private hideCateSvc: HideCategoryService,
        private userPermService: UserPermissionService) { }

  ngOnInit(): void {
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
    // this.getCurrentObjClass();
  }

  checkPermission(objClass: ObjClassModel, type: PermissionType) {
    if (!objClass.id) return false;
    return this.userPermService.checkPermission(objClass, type)
  }

  getCurrentObjClass() {
    this.userPermService.getObjClassByCode(this.energyFieldService.objClass, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ObjClassModel[];
        for (let oc of data) {
          if (oc.code.toLowerCase() === this.energyFieldService.objClass.toLowerCase()) {
            this.currentObjClass = oc;
            break;
          }
        }
        if (!this.currentObjClass.code) this.toast.error(this.translate.instant("permission-user_perm_obj_class_fail"));
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  searchData(sortBy: string, sortOrder: string, searchKey: string) {
    this.isShowLoading = true;
    this.energyFieldService.getListShow(sortBy, sortOrder, searchKey).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listEnergyField = result.data;
        this.isShowLoading = false;
        this.getCurrentObjClass();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']
    
    this.searchData(this.sortBy, this.sortOrder, this.searchKey);
  }

  create() {
    this.routerService.navigate(['category/industry-and-trade/28/create'], { queryParams: {} });
  }

  edit(id: string) {
    this.routerService.navigate(['category/industry-and-trade/28/update', id], { queryParams: {} });
  }

  delete(id: string){
    this.title = "category-energy-field-confirmdelete_title";
    this.subTitle = "category-energy-field-confirmdelete_subtitle";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit($event){
    this.energyFieldService.delete($event).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
          this.toast.success(this.translate.instant("delete-success"));

          this.searchData(this.sortBy, this.sortOrder, this.searchKey);
      } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
        this.toast.error(error.message);
    })
    this.deleteModal.close();
  }
  
  hide() {
    this.routerService.navigate(['category/industry-and-trade/28/hide'], { queryParams: {} });
  }

  toggleHide(id: any) {
    let data = {
        id: id,
        show: 0
    }
    this.energyFieldService.update(data).subscribe(rs=>{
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
