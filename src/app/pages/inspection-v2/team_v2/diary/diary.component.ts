import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { ToastrService } from "ngx-toastr";
import { Basic } from "@core/lib/basic";
import { AuthService } from "@app/core/services/auth/auth.service";
import {
    ApiReturnModel,
    ListPagingModel,
    ChangeURLModel,
} from "@shared/models/global.model";
import { BasicService } from "@core/services/basic/basic.service";
import { PlanService } from "../../shared/services/plan.service";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { MainService } from "@core/services/main/main.service";
import { ObjClassModel, ObjTypeModel } from "@app/shared/models/main.model";
import { PermissionType } from "@core/services/permission/enums/permission.enum";
import { UserPermissionService } from "@core/services/permission/services/user-permission.service";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import "../../../../core/extensions/string-extension";
import { TeamService } from "../../shared/services/team.service";
import { InspectionTeamV2Model, TeamMembersModelGet, TeamMembersModelShow } from "../../shared/models/team.model";
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { saveAs } from 'file-saver';
import { InspectionSupervisorPositionEnum } from '@app/shared/enums/inspection-member-type.enum';
@Component({
    selector: "app-diary",
    templateUrl: "./diary.component.html",
    styleUrls: ["./diary.component.scss"],
})
export class DiaryComponent implements OnInit {
    //#region Input, Output

    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;

    //#endregion

    //#region Constant

    readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
    readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
    readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
    readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

    //#endregion

    //#region Variable

    code: string = "InspectionTeamDiary";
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
    sort: string = "asc";
    sortBy: string = "inspectionPeriod";

    //delete modal
    title: string;
    subTitle: string;
    modalType: string;

    currentObjClass: ObjClassModel = new ObjClassModel();

    inspectionTeamId: string;
    departmentName: string = 'inspection-team-diary-department-name';

    //team detail
    teamDetail: InspectionTeamV2Model = new InspectionTeamV2Model;
    teamMembers : TeamMembersModelGet[] = [];
    positionTeamMemberList: ObjTypeModel[] = [];
    showTeamMembers_TD: TeamMembersModelShow[] = [];
    showTeamMembers_PD: TeamMembersModelShow[] = [];
    showTeamMembers_TV: TeamMembersModelShow[] = [];

    positionTeamSupervisorList: ObjTypeModel[] = [];
    teamSupervisors : TeamMembersModelGet[] = [];
    showteamSupervisors_TD: TeamMembersModelShow[] = [];

    loading:boolean = true;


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
        private _teamService: TeamService,
        private _userService: UserService
    ) {
        this._activatedRoute.queryParams.subscribe((data) => {
            this.page = data.page ? parseInt(data.page) : 1;
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.sort = data.sort ? data.sort : "asc";
            this.sortBy = data.sortBy ? data.sortBy : "inspectionPeriod";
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
        this._loadInspectionTeamDetail(this.inspectionTeamId);
        this._loadInspectionTeamSupervison(this.inspectionTeamId);
        this._loadData(
            this.page,
            this.pageSize,
            this.sort,
            this.sortBy,
            this.searchKey,
            this.inspectionTeamId
        );
    }

    ngAfterViewInit(): void {}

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
        let extendUrl = "";
        this.isShowLoading = true;
        this._planService
            .getListPagingInspectionTeamDiaryByTeamV2(
                page,
                pageSize,
                sort,
                sortBy,
                searchKey,
                inspectionTeamId,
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

    private _submitDelete(id) {
        this._planService.deleteInspectionTeamDiaryV2(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._toastService.success(
                        this._translate.instant(
                            "inspection-team-diary-delete-success"
                        )
                    );
                    this._loadData(
                        this.page,
                        this.pageSize,
                        this.sort,
                        this.sortBy,
                        this.searchKey,
                        this.inspectionTeamId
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

    private _exportReport(inspectionTeamId: string) {
        this._teamService.exportDiary(inspectionTeamId).subscribe(
            (rs) => {
                const date = new Date().getTime();
                const fileName = 'NhatKyLamViec_' + '_' + date + '.docx';
                saveAs(rs, fileName);
            },
            (error) => {
                this._toastService.error(error.message);
            }
        );
    }

    private _loadInspectionTeamDetail(id: string) {
        this._teamService.readInspectionTeamV2(id).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.teamDetail = result.data;
            this.teamMembers = result.data.inspectionTeamMembers as TeamMembersModelGet[];
            this.teamMembers.forEach(t => {
                const member = t as any;
                if (t.positionCode == 'TD') this.showTeamMembers_TD.push(member)
                if (t.positionCode == 'PD') this.showTeamMembers_PD.push(member)
                if (t.positionCode == 'TV') this.showTeamMembers_TV.push(member)
            })
            this.getPositionTeamMemberList();
          } else {
            if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
          }
        }, error => {
          this._toastService.error(error.message);
        })
      }

    // loadUsersAndPositionsTeamMember() {
    //     this.loading = true
    //     this.teamMembers.forEach(t => {
    //         if (!t.userId) return;
    //         this._userService.getUserDetail(t.userId).subscribe(rs => {
    //             let result = rs as ApiReturnModel;
    //             if (result.code == 0) {
    //                 let member = {
    //                     user: result.data,
    //                     position: this.positionTeamMemberList.find(p => p.code == t.positionCode)
    //                 } as TeamMembersModelShow;
    //                 if (t.positionCode == 'TD') this.showTeamMembers_TD.push(member)
    //                 if (t.positionCode == 'PD') this.showTeamMembers_PD.push(member)
    //                 if (t.positionCode == 'TV') this.showTeamMembers_TV.push(member)
    //                 this.loading = false
    //             } else {
    //                 if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
    //             }
    //         }, error => {
    //             this._toastService.error(error.message);
    //         })
    //     })
    // }

    getPositionTeamMemberList() {
        this._teamService.getPosition('InspectionTeamMembers').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.positionTeamMemberList = result.data;
                // this.loadUsersAndPositionsTeamMember();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })
    }

    private _loadInspectionTeamSupervison(inspectionTeamId: string) {
        this._teamService.getAllInspectionTeamActivitySupervison(inspectionTeamId).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let teamSupervision = result.data;
            this.teamSupervisors = teamSupervision[0]?.inspectionSupervisors as TeamMembersModelGet[];
            this.getPositionTeamSupervisorList();
          } else {
            if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
          }
        }, error => {
          this._toastService.error(error.message);
        })
      }

    loadUsersAndPositionsTeamSupervisor() {
        this.loading = true
        this.teamSupervisors?.forEach(t => {
            if (!t.userId) return;
            if (t.positionCode == InspectionSupervisorPositionEnum.GIAM_SAT_TRUONG) {
                const leader = t as any;
                this.showteamSupervisors_TD.push(leader);
            }
            // this._userService.getUserDetail(t.userId).subscribe(rs => {
            //     let result = rs as ApiReturnModel;
            //     if (result.code == 0) {
            //         let member = {
            //             user: result.data,
            //             position: this.positionTeamSupervisorList.find(p => p.code == t.positionCode)
            //         } as TeamMembersModelShow;
            //         if (t.positionCode == 'GIAM_SAT_TRUONG') this.showteamSupervisors_TD.push(member)
            //         this.loading = false
            //     } else {
            //         if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            //     }
            // }, error => {
            //     this._toastService.error(error.message);
            // })
        })
    }

    getPositionTeamSupervisorList() {
        this._teamService.getPosition('InspectionTeamSupervisors').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.positionTeamSupervisorList = result.data;
                this.loadUsersAndPositionsTeamSupervisor();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })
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

    handleExportReport() {
        this._exportReport(this.inspectionTeamId);
    }

    handleGoToCreatePage() {
        this._routerService.navigate(
            [`inspection-v2/team_v2/team/${this.inspectionTeamId}/diary/create`],
            {}
        );
    }

    handleGoToDetailPage(data: any) {
        this._routerService.navigate(
            [
                `inspection-v2/team_v2/team/${this.inspectionTeamId}/diary/detail`,
                data.id,
            ],
            {
                queryParams: {},
            }
        );
    }

    handleGoToEditPage(data: any) {
        this._routerService.navigate(
            [
                `inspection-v2/team_v2/team/${this.inspectionTeamId}/diary/update`,
                data.id,
            ],
            {
                queryParams: {},
            }
        );
    }

    handleOpenDeleteModal(data: any) {
        this.title = "inspection-team-diary-delete_title";
        this.subTitle = "inspection-team-diary-delete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(data.id);
    }

    handleSubmitDelete($event) {
        const id = $event;
        if (!id) return;
        this._submitDelete(id);
    }

    handleBack() {
        this._routerService.navigate(["inspection-v2/team_v2/team"], {});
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

    calcOrderNum(index: number) {
        return this.pageSize * (this.page - 1) + (index + 1);
    }

    renderDisplayValue(data: any, type: string) {
        if (["DateTime", "Date", "Time"].includes(type)) {
            return Basic.formatDateTime(data);
        }
        if (["InspectionTeamV2"].includes(type)) {
            return data?.name;
        }
        return data;
    }

    //#endregion
}
