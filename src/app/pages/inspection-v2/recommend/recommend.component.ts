import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import {
  ApiReturnModel,
  ListPagingModel,
  ChangeURLModel,
} from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PlanService } from '../shared/services/plan.service';
import { InspectionPlanModel } from '../shared/models/plan.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { MainService } from '@core/services/main/main.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import '../../../core/extensions/string-extension';
import { saveAs } from 'file-saver';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { FieldsService } from '@app/core/services/fields/fields.service';

@Component({
    selector: "app-recommend",
    templateUrl: "./recommend.component.html",
    styleUrls: ["./recommend.component.scss"],
})
export class RecommendComponent implements OnInit {
    //#region Input, Output

    @ViewChild("selectboxYearListId")
    _selectboxYearList: SelectboxWSearchComponent;
    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

    //#endregion

    //#region Constant
    readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
    readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
    readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
    readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

    //#endregion

    //#region Variable

    code: string = "InsSpecObject";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    hiddenObjFields: string[] = ["Id", "CreatedAt", "UpdatedAt"];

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
    sort: string = "desc";
    sortBy: string = "start";

    //delete modal
    title: string;
    subTitle: string;
    modalType: string;

    selectedYear: any = {};
    yearValue: string = "";
    yearsList: any[] = [];
    selectedDepartment: any = {};
    departmentValue: string = "";
    departmentsList: any[] = [];
    selectedObjClass: any = {};
    ObjClassValue: string = "";
    ObjClassList: any[] = [];


    currentObjClass: ObjClassModel = new ObjClassModel();

    //#endregion

    //#region Constructor

    constructor(
        private _routerService: Router,
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _toastService: ToastrService,
        private _translate: TranslateService,
        private _userPermService: UserPermissionService,
        private _basicService: BasicService,
        private _planService: PlanService,
        private _mainService: MainService,
        private _documentService: DocumentService,
        private _fieldsService: FieldsService
    ) {
        this._activatedRoute.queryParams.subscribe((data) => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "";
            this.yearValue = data.year ? data.year : "";
            this.departmentValue = data.departmentCode ? data.departmentCode : "";
            this.ObjClassValue = data.objClassCode ? data.objClassCode : "";
        });
    }

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
        this._loadYears();
        this._loadDepartments();
        this._loadObjClasses();
        
        this._loadObjFields();
        this._loadObjClassData();
    }

    ngAfterViewInit(): void {
        let selectedYear = this.yearsList.filter(
            (item) => item.id === this.yearValue
        )[0];
        if (selectedYear) {
            this._selectboxYearList.selectedRow(selectedYear);
        }
    }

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
        year: string,
        department: string,
        objClass: string
    ) {
        let extendUrl =
            "&criteriaCode=SPEDPROPAUDIT&year={year}&departmentCode={departmentCode}&objClassCode={objClassCode}"
                .replace("{year}", year)
                .replace("{departmentCode}", department)
                .replace("{objClassCode}", objClass);
        this.isShowLoading = true;
        this._planService
            .getListPagingInspectionSpecializationObjectV2(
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

    private _loadYears() {
        this.yearsList = this._basicService.getYearsList(true);
    }

    private _loadDepartments() {
        this._documentService.getListDepartmentV2()
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.departmentsList = result.data
                        this.selectedDepartment = result.data?.length === 1 ? result.data[0] : {id: 0, name: 'Tất cả phòng ban'}
                        this.departmentsList.unshift({id: 0, name: 'Tất cả phòng ban'})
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
    // Lớp đối tượng
    private _loadObjClasses() {
        let apiUrl = '{SystemApiURL}/ObjClass?funcModuleCodes=FMITDA&sortOrder=asc&sortBy=layerGroup';
        this._fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.ObjClassList = result.data;
                    this.ObjClassList.unshift({id: 0, name: 'Tất cả lớp đối tượng'})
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

    private _submitDelete(id) {
        this._planService.deleteInspectionSpecializationObjectObjClassV2(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._toastService.success(
                        this._translate.instant(
                            "inspection-object-recommend-delete-success"
                        )
                    );
                    this._loadData(
                        this.page,
                        this.pageSize,
                        this.sort,
                        this.sortBy,
                        this.searchKey,
                        this.yearValue,
                        this.departmentValue,
                        this.ObjClassValue
                    );
                    this._deleteModal.close();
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
            this.yearValue,
            this.departmentValue,
            this.ObjClassValue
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
            this.yearValue,
            this.departmentValue,
            this.ObjClassValue
        );
    }

    handleGoToCreatePage() {
        this._routerService.navigate([`inspection-v2/recommend/create`], {});
    }

    handleOpenDeleteModal(data: InspectionPlanModel) {
        this.title = "inspection-object-recommend-delete_title";
        this.subTitle = "inspection-object-recommend-delete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(data.id);
    }

    handleSubmitDelete($event) {
        const id = $event;
        if (!id) return;
        this._submitDelete(id);
    }

    handleChangeYear($event) {
        this.selectedYear = $event.data;
        this.yearValue = this.selectedYear.id;

        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.yearValue,
            this.departmentValue,
            this.ObjClassValue
        );
    }

    handleChangeDepartment($event) {
        if ($event.id == 0) this.departmentValue = ''
        else {
            this.selectedDepartment = $event.data;
            this.departmentValue = this.selectedDepartment.code;    
        }

        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.yearValue,
            this.departmentValue,
            this.ObjClassValue
        );
    }

    handleChangeObjClass($event) {
        if ($event.id == 0) this.ObjClassValue = ''
        else {
            this.selectedObjClass = $event.data;
            this.ObjClassValue = this.selectedObjClass.code;
        }

        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.yearValue,
            this.departmentValue,
            this.ObjClassValue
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
            {
                key: "year",
                value: this.yearValue ? this.yearValue : "",
            },
            {
                key: "departmentCode",
                value: this.departmentValue ? this.departmentValue : "",
            },
            {
                key: "objClassCode",
                value: this.ObjClassValue ? this.ObjClassValue : "",
            },
        ] as ChangeURLModel[];
        this._basicService.replaceUrlParamsV2(currentUrl, data);
    }

    calcOrderNum(index: number) {
        return this.pageSize * (this.page - 1) + (index + 1);
    }

    renderDisplayValue(data: any, type: string) {
        if (["DateTime", "Date", "Time"].includes(type)) {
            return Basic.formatDateTime(data);
        }
        if (["ObjClass", "ObjType", "District", "Ward"].includes(type)) {
            return data?.name;
        }
        return data;
    }

    //#endregion
}
