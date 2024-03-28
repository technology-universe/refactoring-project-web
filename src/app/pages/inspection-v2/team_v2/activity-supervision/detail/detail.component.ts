import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionTeamSupervisionModel, TeamMembersModelGet, TeamMembersModelShow } from '@app/pages/inspection-v2/shared/models/team.model';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ObjTypeModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateModalComponent } from './create-modal/create-modal.component';
import { saveAs } from 'file-saver';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

@Component({
    selector: 'app-detail',
    templateUrl: './detail.component.html',
    styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
    @ViewChild(CreateModalComponent) _createModal: CreateModalComponent;

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    actSupCode: string = "InspectionTeamActivitySupervision";
    actSupReportCode: string = "InspectionTeamActivitySupervisionReport";
    actSupResultCode: string = "InspectionTeamActivitySupervisionResult";

    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    resultDataObjFields: ObjectFieldModel[] = [];
    reportDataObjFields: ObjectFieldModel[] = [];

    dataId: string = "";
    showingData: InspectionTeamSupervisionModel = new InspectionTeamSupervisionModel;
    notShowingFields: string[] = ["Id", "InspectionTeamId", 'InspectionTeamV2', 'CreatedAt', 'UpdatedAt'];
    isShowLoading: boolean = false;
    teamSupervisors: TeamMembersModelGet[] = [];
    positionList: ObjTypeModel[] = [];
    showTeamSupervisors: TeamMembersModelShow[] = [];
    loading: boolean = true;

    inspectionTeamId: string = '';
    reportDatas: any[] = [];
    resultData: any;
    _returnData: object = {};
    
    isCreatePage: boolean = true;
    title: string;
    modalData: any;
    modalFields: any

    //pagination
    page: number = 1;
    pageSize: number = 10;
    totalData: number = 0;
    sort: string = "";
    sortBy: string = "";

    // delete modal
    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
    deleteTitle: string;
    deleteSubTitle: string;
    deleteModalType: string;
    fileTypeDelete: string;

    constructor(private userService: UserService, private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute,
        private toast: ToastrService, private basicService: BasicService, private translate: TranslateService, private teamService: TeamService, private routerService: Router) {
        this.activatedRoute.params.subscribe(params => {
            this.dataId = params.id;
            this.inspectionTeamId = params.inspectionTeamId;
        })
    }

    ngOnInit(): void {
        this.loadDataActivitySupervision(this.dataId);
        this.loadDataActivitySupervisionResult(this.dataId);
        
        this.loadReportDataObjFields();
        this.loadResultDataObjFields();
        this.loadDataActivitySupervisionReport();
    }

    loadDataActivitySupervision(id: string) {
        this.teamService.readInspectionTeamActivitySupervison(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.showingData = result.data;
                this.teamSupervisors = result.data.inspectionSupervisors as TeamMembersModelGet[];
                this.getPositionList();
                this.loadObjFields(this.actSupCode, "");
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadUsersAndPositions() {
        this.loading = true
        this.teamSupervisors.forEach(t => {
            if (!t.userId) return;
            this.userService.getUserDetail(t.userId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let member = {
                        user: result.data,
                        position: this.positionList.find(p => p.code == t.positionCode)
                    } as TeamMembersModelShow;
                    this.showTeamSupervisors.push(member)
                    this.loading = false;
                } else {
                    if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        })
    }

    getPositionList() {
        this.teamService.getPosition('InspectionSupervisors').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.positionList = result.data;
                this.loadUsersAndPositions();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadObjFields(code: string, subCode: string) {
        this.mainService.getListObjFields(code, subCode, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.objFields = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    back() {
        this.basicService.backToPreviousPage(`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision`);
    }

    handleGoToTeamMemberDiary() {
        this.routerService.navigate([`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision/supervisorDiary/${this.dataId}`], { queryParams: {} });
    }
  
    exportFile(type: string) {
        this._exportFile(this.dataId, type);
    }

    private _exportFile(id: string, type) {
        let extendUrl = `?type=${type}`;
        this.teamService.exportInspectionTeamActivitySupervison(id, extendUrl).subscribe(
            (rs) => {
                const date = new Date().getTime();
                const fileName = 'File' + '_' + date + '.docx';
                saveAs(rs, fileName);
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }

    delete(id: string, type: string) {
        this.deleteTitle = "global_delete_title";
        this.deleteSubTitle = "global_delete_subtitle";
        this.deleteModalType = "delete";
        this.fileTypeDelete = type;
        this._deleteModal.open(id)

    }

    submitDelete($event) {
        let id = $event;
        let service;
        if (this.fileTypeDelete == 'RESULT') {
            service = this.teamService.deleteInspActSupResult(id);
        }
        else if (this.fileTypeDelete == 'REPORT') {
            service = this.teamService.deleteInspActSupReport(id);
        }
        service?.subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
                this.toast.success(this.translate.instant("global_delete_success"));
                this._deleteModal.close();
                if (this.fileTypeDelete == 'RESULT') {
                    this.loadDataActivitySupervisionResult(this.dataId);
                }
                else if (this.fileTypeDelete == 'REPORT') {
                    this.loadDataActivitySupervisionReport();
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    //#region Result
    loadDataActivitySupervisionResult(id: string) {
        this.teamService.readInspActSupResultByActSupId(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.resultData = result.data;
            }
            else if (result.code == 4) {
                
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadResultDataObjFields() {
        this.mainService.getListObjFields(this.actSupResultCode, "", "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.resultDataObjFields = result.data;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    handleGoToCreateResult() {
        this._createModal.title = this.translate.instant('inspection-team-activity-supervision-result-create');
        this._createModal.isCreatePage = true;
        this._createModal.showingData = null;
        this._createModal.objFields = this.resultDataObjFields;
        this._createModal.type = 'RESULT';
        this._createModal.inspActSupId = this.dataId
        this._createModal.open();
    }

    handleGoToUpdateResult() {
        this._createModal.title = this.translate.instant('inspection-team-activity-supervision-result-update');
        this._createModal.isCreatePage = false;
        this._createModal.showingData = this.resultData;
        this._createModal.objFields = this.resultDataObjFields;
        this._createModal.type = 'RESULT';
        this._createModal.inspActSupId = this.dataId
        this._createModal.open();
    }

    exportResult() {
        this._exportResult(this.resultData.id);
    }

    private _exportResult(id: string) {
        this.teamService.exportInspActSupResult(id).subscribe(
            (rs) => {
                const date = new Date().getTime();
                const fileName = 'KetQuaGiamSat' + '_' + date + '.docx';
                saveAs(rs, fileName);
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }
    //#endregion

    //#region Report
    loadReportDataObjFields() {
        this.mainService.getListObjFields(this.actSupReportCode, "", "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.reportDataObjFields = result.data;
                this.reportDataObjFields = this.reportDataObjFields.filter(
                    (objField) =>
                        !this.notShowingFields.includes(objField.code)
                );

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadDataActivitySupervisionReport() {
        let extendUrl = `&inspectionTeamActivitySupervisionId=${this.dataId}`
        this.teamService.getListPagingInspActSupReport(this.page, this.pageSize, "", "", "", extendUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data as ListPagingModel;
                this.reportDatas = data.content;
                this.totalData = data.totalElements;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    handleGoToCreateReport() {
        this._createModal.title = this.translate.instant('inspection-team-activity-supervision-report-create');
        this._createModal.isCreatePage = true;
        this._createModal.showingData = null;
        this._createModal.objFields = this.reportDataObjFields;
        this._createModal.type = 'REPORT';
        this._createModal.inspActSupId = this.dataId
        this._createModal.open();
    }

    handleGoToUpdateReport(data: any) {
        this._createModal.title = this.translate.instant('inspection-team-activity-supervision-report-update');
        this._createModal.isCreatePage = false;
        this._createModal.showingData = data;
        this._createModal.objFields = this.reportDataObjFields;
        this._createModal.type = 'REPORT';
        this._createModal.inspActSupId = this.dataId
        this._createModal.open();
    }

    exportReport(id: string) {
        this._exportReport(id);
    }

    private _exportReport(id: string) {
        this.teamService.exportInspActSupReport(id).subscribe(
            (rs) => {
                const date = new Date().getTime();
                const fileName = 'BienBanLamViec' + '_' + date + '.docx';
                saveAs(rs, fileName);
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }
    //#endregion

    onFormChange($event) {
        this._returnData = $event;
    }

    renderDisplayValue(data: any, type: string) {
        if (['DateTime', 'Date', 'Time'].includes(type)) {
            return this.formatShowingData(data);
        }
        if (['Supervisor'].includes(type)) {
            return `${data.user?.lastName} ${data.user?.firstName}` 
        }
        return data;
    }

    private formatShowingData(dateTime: string){

        const [date, time] = dateTime.split(' ');
        const [hour, minute, second] = time.split(':');
        const [year, month, day] = date.split('-');
        if (time) return `${hour}:${minute} ${day}-${month}-${year}`;
        else return `${day}-${month}-${year}`;
    }

    calcOrderNum(index: number) {
        return this.pageSize * (this.page - 1) + (index + 1);
    }

    outData($event) {
        let data = $event.data;
        let id = $event.id;
        let type = $event.type;
        let isCreatePage = $event.isCreatePage;
        data["InspectionTeamActivitySupervisionId"] = this.dataId;
        data["InspectionTeamActivitySupervision"] = {
            id: this.dataId
        }

        if (isCreatePage == true) {
            this.create(data, type);
        }
        else {
            this.update(id, data, type);
        }
    }

    create(data: any, type: string) {
        let service;
        if (type === 'RESULT') {
            service = this.teamService.createInspActSupResult(data);
        } else if (type === 'REPORT') {
            service = this.teamService.createInspActSupReport(data);
        }
        service?.subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("global_create_success"))
                this._createModal.close();

                if (type === 'RESULT') {
                    this.loadDataActivitySupervisionResult(this.dataId);
                } else if (type === 'REPORT') {
                    this.loadDataActivitySupervisionReport();
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    update(id: string, data: any, type: string) {
        let service;
        if (type === 'RESULT') {
            service = this.teamService.updateInspActSupResult(id, data);
        } else if (type === 'REPORT') {
            service = this.teamService.updateInspActSupReport(id, data);
        }
        service?.subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("global_update_success"))
                this._createModal.close();

                if (type === 'RESULT') {
                    this.loadDataActivitySupervisionResult(this.dataId);
                } else if (type === 'REPORT') {
                    this.loadDataActivitySupervisionReport();
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
}
