import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerFieldsModel, LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@app/core/lib/basic';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { AgriIndFacilityModel } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { MainService } from '@app/core/services/main/main.service';
import { ObjClassModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { TeamService } from '../../shared/services/team.service';
import '../../../../core/extensions/string-extension';

@Component({
    selector: 'app-activity-supervision',
    templateUrl: './activity-supervision.component.html',
    styleUrls: ['./activity-supervision.component.scss']
})
export class ActivitySupervisionComponent implements OnInit {


    code: string = "InspectionTeamActivitySupervision";
    subCode: string = "";
    currentObjClass: ObjClassModel = new ObjClassModel();
    currentObjFields: ObjectFieldModel[] = [];
    hiddenObjFields: string[] = ["Id", "CreatedAt", "UpdatedAt", "InspectionTeamV2", "InspectionTeamId"];
    inspectionTeamId: string;

    showingData: AgriIndFacilityModel[] = [];
    totalData: number = 0;

    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    isShowLoading: boolean = false;
    //pagination
    page: number;
    pageSize: number = 10;
    //search
    searchKey: string = "";
    //sort
    sort: string = "desc";
    sortBy: string = "createdAt";
    urlExtend: string = ''

    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
    title: string;
    subTitle: string;
    modalType: string;

    _permissionViewType: PermissionType = PermissionType.view;
    _permissionUpdateType: PermissionType = PermissionType.update;
    _permissionCreateType: PermissionType = PermissionType.create;
    _permissionDeleteType: PermissionType = PermissionType.delete;

    constructor(
        private _teamService: TeamService,
        private _authService: AuthService,
        private _routerService: Router,
        private _activatedRoute: ActivatedRoute,
        private _userPermService: UserPermissionService,
        private _toastService: ToastrService,
        private _basicService: BasicService,
        private _translate: TranslateService,
        private _mainService: MainService,
    ) {
        this._activatedRoute.queryParams.subscribe(data => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "desc";
            this.sortBy = data.sortBy ? data.sortBy : "createdAt";
        })

        this._activatedRoute.params.subscribe((params) => {
            this.inspectionTeamId = params.inspectionTeamId;
        });
    }

    ngOnInit(): void {
        this._loadObjClassData();
        this._loadObjFields();
        this.loadData()
    }

    checkPermission(objClass: any, type: PermissionType) {
        return this._userPermService.checkPermission(objClass, type)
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

    private _loadObjFields() {
        this._mainService
            .getListObjFields(this.code, this.subCode, "")
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.currentObjFields = result.data;
                        this.currentObjFields = this.currentObjFields.filter(
                            (objField) =>
                                !this.hiddenObjFields.includes(objField.code)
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
    }

    loadData() {
        this.isShowLoading = true;
        this._teamService.getListPagingInspectionTeamActivitySupervison(this.inspectionTeamId, this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, this.urlExtend).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
                let data = result.data as ListPagingModel;
                this.showingData = data.content;

                this.totalData = data.totalElements;
                this.changeUrl();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this.isShowLoading = false;
            this._toastService.error(error.message);
        })
    }

    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [{
            key: "page",
            value: this.page
        }, {
            key: "sort",
            value: this.sort
        }, {
            key: "sortBy",
            value: this.sortBy
        }, {
            key: "searchKey",
            value: this.searchKey
        }] as ChangeURLModel[];
        this._basicService.replaceUrlParamsV2(currentUrl, data);
    }


    formatDateTime(datetime: string) {
        let data = Basic.formatDateTime(datetime);
        let date = data.split(" ");
        if (date.length === 1) return date[0];
        else return date[1]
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

    changePage($event) {
        this.page = $event as number;
        this.loadData()
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData()
    }

    back() {
        this._routerService.navigate([`inspection-v2/team_v2/team`], { queryParams: {} });
    }

    create() {
        this._routerService.navigate([`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision/create`], { queryParams: {} });
    }

    detail(id: string) {
        this._routerService.navigate([`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision/detail`, id], { queryParams: {} });
    }

    edit(id: string) {
        this._routerService.navigate([`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision/update`, id], { queryParams: {} });
    }

    delete(id: string) {
        this.title = "global_delete_title";
        this.subTitle = "global_delete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(id)
    }

    submitDelete($event) {
        let id = $event;
        this._teamService.deleteInspectionTeamActivitySupervison(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
                this._toastService.success(this._translate.instant("global_delete_success"));
                this._deleteModal.close();
                this.loadData()
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })
    }

    renderDisplayValue(date: string, type: string) {
        if (['DateTime', 'Date', 'Time'].includes(type)) {
            return Basic.formatDateTime(date);
        }
        return date;
    }

    calcOrderNum(index: number) {
        return this.pageSize * (this.page - 1) + (index + 1);
    }
}
