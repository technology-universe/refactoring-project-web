import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { AuthService } from "@app/core/services/auth/auth.service";
import {
    ApiReturnModel,
    ListPagingModel,
    ChangeURLModel,
} from "@shared/models/global.model";
import { BasicService } from "@core/services/basic/basic.service";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { MainService } from "@core/services/main/main.service";
import { ObjClassModel, ObjTypeModel } from "@app/shared/models/main.model";
import { PermissionType } from "@core/services/permission/enums/permission.enum";
import { UserPermissionService } from "@core/services/permission/services/user-permission.service";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import "../../../../core/extensions/string-extension";
import { TeamService } from "../../shared/services/team.service";
import { Basic } from "@app/core/lib/basic";
import { saveAs } from 'file-saver';

@Component({
    selector: 'app-deadline-diary',
    templateUrl: './deadline-diary.component.html',
    styleUrls: ['./deadline-diary.component.scss']
})
export class DeadlineDiaryComponent implements OnInit {

    //#region Input, Output

    //#endregion

    //#region Constant

    readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
    readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
    readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
    readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

    //#endregion

    //#region Variable

    code: string = "InspectionTeamDeadlineDiary";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    hiddenObjFields: string[] = ["Id", "UpdatedAt"];

    showingData: any[] = [];
    totalData: number = null;
    isShowLoading: boolean = false;
    scrollbarConfig: PerfectScrollbarConfigInterface = {
        suppressScrollX: false,
    };

    //pagination
    page: number;
    pageSize: number = 10;
    //search
    searchKey: string = "";
    //sort
    sort: string = "asc";
    sortBy: string = "seqNum";

    //delete modal
    title: string;
    subTitle: string;
    modalType: string;

    currentObjClass: ObjClassModel = new ObjClassModel();

    inspectionTeamId: string;
    loading: boolean = true;
    //#endregion

    //#region Constructor

    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _toastService: ToastrService,
        private _userPermService: UserPermissionService,
        private _basicService: BasicService,
        private _mainService: MainService,
        private _teamService: TeamService,
    ) {
        this._activatedRoute.queryParams.subscribe((data) => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "seqNum";
        });

        this._activatedRoute.params.subscribe((params) => {
            this.inspectionTeamId = params.inspectionTeamId;
        });
    }

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
        this._loadObjFields();
        this._loadObjClassData();
        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.inspectionTeamId
        );
    }

    ngAfterViewInit(): void { }

    //#endregion

    //#region Data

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
        page: number,
        pageSize: number,
        sort: string,
        sortBy: string,
        searchKey: string,
        inspectionTeamId: string
    ) {
        let extendUrl = `&inspectionTeamId=${this.inspectionTeamId}`;
        this.isShowLoading = true;
        this._teamService
            .getListPagingDeadlineDiary(
                page,
                pageSize,
                sort,
                sortBy,
                searchKey,
                extendUrl
            )
            .subscribe(
                (rs) => {
                    this.isShowLoading = false;
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.changeUrl();
                        let data = result.data as ListPagingModel;
                        this.totalData = data.totalElements;
                        this.showingData = data.content;
                    } else {
                        if (!this._authService.checkInvalidResponse(result))
                            this._toastService.error(result.message);
                    }
                },
                (error) => {
                    this.isShowLoading = false;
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
                        this.objFields = result.data;
                        this.objFields = this.objFields.filter(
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
    //#endregion

    //#region Event

    handleChangePage($event) {
        this.page = $event as number;
        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.inspectionTeamId
        );
    }

    handleSearch($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.inspectionTeamId
        );
    }

    handleBack() {
        this._basicService.backToPreviousPage(`inspection-v2/team_v2/team/detail/${this.inspectionTeamId}`);
    }

    handleExport(data) {
        this._exportReport(data.id);
    }

    private _exportReport(id: string) {
        this._teamService.exportDeadlineDiary(id).subscribe(
            (rs) => {
                const date = new Date().getTime();
                const fileName = 'QuyetDinhGiaHan_' + '_' + date + '.docx';
                saveAs(rs, fileName);
            },
            (error) => {
                this._toastService.error(error.message);
            }
        );
    }
    //#endregion

    //#region Method

    checkPermission(objClass: ObjClassModel, type: PermissionType) {
        return this._userPermService.checkPermission(objClass, type);
    }

    changeUrl() {
        let currentUrl = window.location.pathname;
        let data = [
            {
                key: "page",
                value: this.page,
            },
            {
                key: "sort",
                value: this.sort,
            },
            {
                key: "sortBy",
                value: this.sortBy,
            },
            {
                key: "searchKey",
                value: this.searchKey,
            },
        ] as ChangeURLModel[];
        this._basicService.replaceUrlParamsV2(currentUrl, data);
    }

    //#endregion
    formatDateTime(datetime) {
        return Basic.formatDateTime(datetime)
    }

    
    renderTableNameByCode(code: string) {
        let objField = new ObjectFieldModel;
        for (let field of this.objFields) {
            if (field.code.toLowerCase() === code.toLowerCase()) {
                objField = field;
                break;
            }
        }
        if (objField.name) return objField.name;
        else return code;
    }
}