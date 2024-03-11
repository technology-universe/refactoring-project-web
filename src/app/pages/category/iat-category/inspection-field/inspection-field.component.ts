import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { ToastrService } from "ngx-toastr";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { TranslateService } from "@ngx-translate/core";
import { AuthService } from "@app/core/services/auth/auth.service";
import { PermissionType } from "@app/core/services/permission/enums/permission.enum";
import { ObjClassModel } from "@app/core/services/permission/models/permission.model";
import { UserPermissionService } from "@app/core/services/permission/services/user-permission.service";
import { ChemistryModel } from "@app/pages/category/shared/models/category.model";
import { ChemistryService } from "@app/pages/category/shared/services/chemistry.service";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { MainService } from "@app/core/services/main/main.service";
import { PlanService } from "@app/pages/inspection-v2/shared/services/plan.service";
import { ConfigModalComponent } from "./config-modal/config-modal.component";

@Component({
    selector: "app-inspection-field",
    templateUrl: "./inspection-field.component.html",
    styleUrls: ["./inspection-field.component.scss"],
})
export class InspectionFieldComponent implements OnInit {
    inspectionFieldList: any[] = [];
    totalData: number;
    page: number = 1;
    pageSize: number = 10;
    searchKey: string = "";
    sortBy: string = "name";
    sortOrder: string = "asc";
    extendUrl: string = "";

    //delete modal
    @ViewChild(ConfirmModalComponent) deleteModal;
    @ViewChild(ConfigModalComponent) configModal;

    title: string;
    subTitle: string;
    modalType: string;

    code: string = "InspectionField";
    subCode: string = "";

    currentObjClass: ObjClassModel = new ObjClassModel();
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionDeleteType: PermissionType = PermissionType.delete;
    _permissionCreateType: PermissionType = PermissionType.create;
    scrollbarConfig: PerfectScrollbarConfigInterface = {
        suppressScrollX: false,
    };

    constructor(
        private _authService: AuthService,
        private _planService: PlanService,
        private _toastService: ToastrService,
        private routerService: Router,
        public translate: TranslateService,
        private _userPermService: UserPermissionService,
        private _mainService: MainService
    ) {}

    ngOnInit(): void {
        this._loadData(
            this.page,
            this.pageSize,
            this.sortBy,
            this.sortOrder,
            this.searchKey,
            this.extendUrl
        );
        this._loadObjClassData();
    }

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        return this._userPermService.checkPermission(objClass, type);
    }

    private _loadObjClassData() {
        this._mainService
            .getObjClassByCodeAndSubCode(this.code, this.subCode)
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.currentObjClass = result.data[0] as ObjClassModel;
                    } else {
                        if (!this._authService.checkInvalidResponse(result))
                            this._toastService.error(result.message);
                    }
                },
                (error) => {
                    this._toastService.error(error.message);
                }
            );
    }

    private _loadData(
        pageIndex: number,
        pageSize: number,
        sortBy: string,
        sortOrder: string,
        searchKey: string,
        extendUrl
    ) {
        this._planService
            .getListPagingInspectionFieldV2(
                pageIndex,
                pageSize,
                sortBy,
                sortOrder,
                searchKey,
                extendUrl
            )
            .subscribe((data) => {
                let result = data as ApiReturnModel;
                if (result.code === 0) {
                    let value = result.data;
                    this.inspectionFieldList = value.content;
                    this.totalData = value.totalElements;
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastService.error(result.message);
                }
            });
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this._loadData(
            this.page,
            this.pageSize,
            this.sortBy,
            this.sortOrder,
            this.searchKey,
            this.extendUrl
        );
    }

    handleCreate() {
        this.routerService.navigate(["category/industry-and-trade/29/create"], {
            queryParams: {},
        });
    }

    handleEdit(id: string) {
        this.routerService.navigate(
            ["category/industry-and-trade/29/update", id],
            { queryParams: {} }
        );
    }

    handleDelete(id: string) {
        this.title = "category-inspection-field-confirmdelete_title";
        this.subTitle = "category-inspection-field-confirmdelete_subtitle";
        this.modalType = "delete";
        this.deleteModal.open(id);
    }

    submit($event) {
        this._planService.deleteInspectionFieldV2($event).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._toastService.success(
                        this.translate.instant(
                            "category-inspection-field-delete-success"
                        )
                    );
                    this._loadData(
                        this.page,
                        this.pageSize,
                        this.sortBy,
                        this.sortOrder,
                        this.searchKey,
                        this.extendUrl
                    );
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastService.error(result.message);
                }
            },
            (error) => {
                this._toastService.error(error.message);
            }
        );
        this.deleteModal.close();
    }

    changePage($event) {
        this.page = $event as number;
        this._loadData(
            this.page,
            this.pageSize,
            this.sortBy,
            this.sortOrder,
            this.searchKey,
            this.extendUrl
        );
    }

    handleConfig(id: string) {
        this.configModal.open(id)
    }

    updateObjClass() {
        this._loadData(this.page, this.pageSize, this.sortBy, this.sortOrder, this.searchKey, this.extendUrl)
    }
}
