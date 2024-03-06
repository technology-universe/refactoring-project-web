import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from '@core/services/main/main.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';
import { InspectionTeamModel, InspectionTeamV2Model, TeamMembersModelPost, TeamMembersModelGet, TeamMembersModelShow, InspectionTeamSupervisionModel } from '@app/pages/inspection-v2/shared/models/team.model';
import { DepartmentModel, ObjTypeModel } from '@app/shared/models/layerlist.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ConfigModalComponent } from './config-modal/config-modal.component';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {

    @ViewChild(ConfigModalComponent) _addTeamSupervisors: ConfigModalComponent;

    code: string = "InspectionTeamActivitySupervision";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "inspectionteamid", 'inspectionteamv2'];

    isCreatePage: boolean = true;
    isShowLoading: boolean = false;
    scrollbarConfig: PerfectScrollbarConfigInterface = {};

    dataId: string = "";
    inspectionTeamId: string = '';
    showingData: InspectionTeamSupervisionModel = new InspectionTeamSupervisionModel;
    _returnData: object = {};

    //#endregion edit feature instance
    // teammember
    teamSupervisors: TeamMembersModelGet[] = [];
    showTeamSupervisors: TeamMembersModelShow[] = [];
    positionList: ObjTypeModel[] = [];
    isConfirming: boolean = false;
    inspectionMemberStatus: string
    inspectionSupervisorReason: string

    constructor(private _userService: UserService,
        private _mainService: MainService,
        private _authService: AuthService,
        private _activatedRoute: ActivatedRoute,
        private _toastService: ToastrService,
        private _basicService: BasicService,
        private _translateService: TranslateService,
        private _teamService: TeamService) {

        this._activatedRoute.params.subscribe(params => {
            this.dataId = params.id;
            this.inspectionTeamId = params.inspectionTeamId;
        })
    }

    ngOnInit(): void {
        this.checkPageType();
        this.isConfirming = false;
    }


    checkPageType() {
        if (this.dataId) {
            this.isCreatePage = false;
        }
        else {
            this.isCreatePage = true;
        }
        this.loadObjFields();
    }

    loadObjFields() {
        this._mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.objFields = result.data;
                if (this.isCreatePage) {
                    this.showingData = new InspectionTeamSupervisionModel;
                    this.filterNotInputFields();
                }
                else {
                    this.loadData(this.dataId);
                }
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })

    }

    loadData(id: string) {
        this._teamService.readInspectionTeamActivitySupervison(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.showingData = result.data;
                this.filterNotInputFields();
                this.teamSupervisors = result.data.inspectionSupervisors;
                this.getPositionList();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })
    }

    renderNameByObjFieldCode(code: string) {
        return this.objFields.find(o => o.code.toLowerCase() == code.toLowerCase()) ?
            this.objFields.find(o => o.code.toLowerCase() == code.toLowerCase())['name'] : '';
    }
    
    getPositionList() {
        this._teamService.getPosition('InspectionSupervisors').subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.positionList = result.data;
                this.loadUsersAndPositions();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
        })
    }

    loadUsersAndPositions() {
        this.teamSupervisors.forEach(t => {
            if (!t.userId) return;
            this._userService.getUserDetail(t.userId).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    let member = {
                        user: result.data,
                        position: this.positionList.find(p => p.code == t.positionCode)
                    } as TeamMembersModelShow;
                    this.showTeamSupervisors.push(member)
                } else {
                    if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
                }
            }, error => {
                this._toastService.error(error.message);
            })
        })
    }

    formatTeamMembers(data: TeamMembersModelShow[]) {
        let returnData: TeamMembersModelPost[] = [];
        data.forEach(d => {
            let formatData = {
                user: {
                    id: d.user.id
                },
                position: {
                    code: d.position.code
                }
            } as TeamMembersModelPost
            returnData.push(formatData)
        })
        return returnData;
    }


    //#region Auto Form
    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
    }

    onFormChange($event) {
        this._returnData = $event;
    }


    formatDateTime(date: string) {
        return Basic.formatDateTime(date);
    }

    //#endregion


    submit() {
        let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
        if (requirementData.isValid) {
            let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

            data['InspectionTeam'] = {
                id: this.inspectionTeamId
            }

            // TeamMembers
            data['InspectionSupervisors'] = this.formatTeamMembers([...this.showTeamSupervisors]);
            data['InspectionSupervisorStatus'] = {
                "Code": this.inspectionMemberStatus
            };
            data['inspectionSupervisorReason'] = this.inspectionSupervisorReason;
        
            if (this.isCreatePage) this.create(data);
            else this.update(this.dataId, data);

        } else {
            let fields = requirementData.invalidFields.join(", ");
            this._toastService.error(this._translateService.instant("popup-editor-error_required").replace('{fields}', fields))
        }
    }

    create(data) {
        this.isConfirming = true;
        this._teamService.createInspectionTeamActivitySupervison(data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this._toastService.success(this._translateService.instant("inspection-team-create_success"));
                this.back();
            } else {
                this.isConfirming = false;
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
            }
        }, error => {
            this._toastService.error(error.message);
            this.isConfirming = false;
        })
    }

    update(id: string, data) {
        this.isConfirming = true;
        this._teamService.updateInspectionTeamActivitySupervison(id, data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this._toastService.success(this._translateService.instant("inspection-team-update_success"));
                this.back();
            } else {
                if (!this._authService.checkInvalidResponse(result)) this._toastService.error(result.message);
                this.isConfirming = false;
            }
        }, error => {
            this._toastService.error(error.message);
            this.isConfirming = false;
        })
    }
    //#endregion

    openTeamSupervisorsConfig() {
        this._addTeamSupervisors.open()
    }

    outListUser($event: any) {
        // let data = JSON.parse($event)
        this.inspectionMemberStatus = $event.inspectionMemberStatus;
        this.inspectionSupervisorReason = $event.inspectionSupervisorReason;
        this.showTeamSupervisors = $event.data as TeamMembersModelShow[];
        this._addTeamSupervisors.close();
    }

    // // remove members
    removeMember(data: TeamMembersModelShow) {
        let index = this.showTeamSupervisors.findIndex(s => s.user.id == data.user.id)
        this.showTeamSupervisors.splice(index, 1)
    }

    back() {
        this._basicService.backToPreviousPage(`inspection-v2/team_v2/team/${this.inspectionTeamId}/activitySupervision`);
    }

}
