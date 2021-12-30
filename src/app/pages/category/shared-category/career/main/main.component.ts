import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { CareerModel } from '@app/pages/zoning-management/shared/models/career.model';
import { CareerService } from '@app/pages/category/shared/services/career.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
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

    //pagination
    page: number
    pageSize: number = 10;
    listCareer: CareerModel[] = []
    searchKey: string = ""
    sortBy: string = 'name'
    sortOrder: string = 'asc'
    //
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;

    objClass: string = 'Career'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;
  
    constructor(public authService: AuthService, private router: Router, private service: CareerService, public toast: ToastrService,
        private basicService: BasicService, public activatedRoute: ActivatedRoute,
        public translate: TranslateService, private userPermService: UserPermissionService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sortOrder = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "name";
        })
    }

    ngOnInit(): void {
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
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

    getCareer(sortBy: string, sortOrder: string, searchKey: string) {
        this.service.getCareer(sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                this.listCareer = result['data']
                this.getCurrentObjClass();
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    loadData(sortOrder: string, sortBy: string, searchKey: string) {
        try {
            this.getCareer(sortBy, sortOrder, searchKey);
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    search($event) {
        this.page = 1
        this.searchKey = $event['search_string']
        
        this.loadData(this.sortOrder, this.sortBy, this.searchKey);
    }

    changePage($event) {
        this.page = $event as number;
    }

    create() {
        this.router.navigate(['category/shared/15/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.router.navigate(['category/shared/15/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-career-confirmdelete_title";
        this.subTitle = "category-career-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        try {
            this.service.delete($event).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(this.translate.instant("delete-success"));

                    this.loadData(this.sortOrder, this.sortBy, this.searchKey)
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

}
