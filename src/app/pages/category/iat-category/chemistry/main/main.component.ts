import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { ObjClassModel } from '@app/core/services/permission/models/permission.model';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { ChemistryModel } from '@app/pages/category/shared/models/category.model';
import { ChemistryService } from '@app/pages/category/shared/services/chemistry.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from '@env/environment';


@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    listChemistry: ChemistryModel[] = [];
    environment = environment;
    allPages: number
    page: number = 1;
    pageSize: number = 10;
    searchKey: string = "";
    sortBy: string = 'type';
    sortOrder: string = 'asc';
    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    title: string;
    subTitle: string;
    modalType: string;
    objClass: string = 'Chemistry'
    currentObjClass: ObjClassModel = new ObjClassModel;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

    constructor(public authService: AuthService, 
        private chemistrySvc: ChemistryService,
        public toast: ToastrService, private routerService: Router,
        public translate: TranslateService,
        private userPermService: UserPermissionService) { }

    ngOnInit(): void {
        this.loadData(this.page, this.pageSize, this.sortBy, this.sortOrder, this.searchKey)
        this.getCurrentObjClass();
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        if (!objClass.id) return false;
        return this.userPermService.checkPermission(objClass, type)
    }

    getCurrentObjClass() {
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
            this.toast.error(error.message);
        })
    }

    // loadData(sortBy: string, sortOrder: string, searchKey: string) {
    //     this.chemistrySvc.getList(sortBy, sortOrder, searchKey).subscribe(rs => {
    //         let result = rs as ApiReturnModel;
    //         if (result.code == 0) {
    //             this.listChemistry = result.data;
    //             this.getCurrentObjClass();
    //         } else {
    //             if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //         }
    //     }, error => {
    //         this.toast.error(error.message);
    //     })
    // }
    loadData(pageIndex: number, pageSize: number, sortBy: string, sortOrder: string, searchKey: string) {
        this.chemistrySvc.getListPaging(pageIndex, pageSize, sortBy, sortOrder, searchKey).subscribe(data => {
            let result = data as ApiReturnModel
            if (result.code === 0) {
                let value = result.data
                this.listChemistry = value.content
                this.allPages = value.totalElements
            }
            else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })
    }

    search($event) {
        this.page = 1
        this.searchKey = $event.search_string
        this.loadData(this.page, this.pageSize, this.sortBy, this.sortOrder, this.searchKey)
    }

    create() {
        this.routerService.navigate(['category/industry-and-trade/25/create'], { queryParams: {} });
    }

    edit(id: string) {
        this.routerService.navigate(['category/industry-and-trade/25/update', id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "category-chemistry-confirmdelete_title";
        this.subTitle = "category-chemistry-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this.chemistrySvc.delete($event).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("category-chemistry-delete-success"));
                this.loadData(this.page, this.pageSize, this.sortBy, this.sortOrder, this.searchKey)
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
        this.deleteModal.close();
    }

    changePage($event) {
        this.page = $event as number;
        this.loadData(this.page, this.pageSize, this.sortBy, this.sortOrder, this.searchKey)
    }
}
