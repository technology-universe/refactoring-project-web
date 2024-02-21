import { Component, OnInit, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@app/core/services/main/main.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-target-result',
    templateUrl: './target-result.component.html',
    styleUrls: ['./target-result.component.scss']
})
export class TargetResultComponent implements OnInit {

    scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
    code: string = "InspectionResult";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    notShowingFields: string[] = ["Id", "CreatedAt", "UpdatedAt"];
    _notShowingEditorFields: string[] = ["id", "createdat", "updatedat"];
    showingData: any = null
    isCreatePage: boolean = true
    _returnData: object = {};
    isViewDetail: boolean = true
    isShowButtonCreate: boolean = true
    targetId: string
    inspectionCode: string
    inspectionTeamId: string

    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
    title: string;
    subTitle: string;
    modalType: string;

    defaultData = {
        Id: '',
        Feature: '',
        Result: '',
        Conclusion: '',
        Measure: '',
        Idea: '',
        Request: '',
        Violate: '',
        Guilty: '',
        CreatedAt: '',
        UpdatedAt: ''
    }

    constructor(private authService: AuthService, private mainService: MainService, private toast: ToastrService, private teamService: TeamService,
                    private translateService: TranslateService) { }

    ngOnInit(): void {
    }

    onSubscribeSelectedTarget(data: any, inspectionCode: string, inspectionTeamId: string) {
        this.inspectionCode = inspectionCode;
        this.inspectionTeamId = inspectionTeamId;
        this.targetId = data.id;
        this.isViewDetail = true;
        this.isShowButtonCreate = true
        this._returnData = {};
        this.showingData = null;
        this.loadObjFields();
        this.loadData()
    }

    loadObjFields() {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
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

    loadData() {
        let extendUrl = `&inspectionTeamId=${this.inspectionTeamId}&inspectionCode=${this.inspectionCode}&targetId=${this.targetId}`;
        this.teamService.getListInspectionResult("", "", "", extendUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                if (result.data.length > 0) {
                    this.showingData = result.data[0];
                    this.isShowButtonCreate = false
                }
                else {
                    this.showingData = this.defaultData;
                    this.isShowButtonCreate = true;
                }
            } else {
                this.showingData = this.defaultData
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    handleGoToCreate() {
        this.isViewDetail = false;
        this.isCreatePage = true;
        this.filterNotInputFields();
    }

    handleGoToUpdate() {
        this.isViewDetail = false;
        this.isCreatePage = false;
        this.filterNotInputFields();
    }

    handleGoToDelete() {
        this.title = "global_delete_title";
        this.subTitle = "global_delete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(this.showingData.id)
    }

    submitDelete($event) {
        let id = $event;
        this.teamService.deleteInspectionResult(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code === 0) {
                this.toast.success(this.translateService.instant("global_delete_success"));
                this._deleteModal.close();

                this.back();
                this.loadData();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
    }

    submit() {
        let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
        if (requirementData.isValid) {
            let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

            data["InspectionTeam"] = {
                "id": this.inspectionTeamId
            }
            data["Inspection"] = {
                "code": this.inspectionCode
            }
            data["inspectionTarget"] = {
                "targetId": this.targetId
            }

            if (this.isCreatePage) this.create(data);
            else this.update(this.showingData.id, data);

        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(this.translateService.instant("popup-editor-error_required").replace('{fields}', fields))
        }
    }

    create(data: any) {
        this.teamService.createInspectionResult(data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translateService.instant("global_create_success"));
                this.back();
                this.loadData();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    update(id: string, data: any) {
        this.teamService.updateInspectionResult(id, data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translateService.instant("global_edit_success"));
                this.back();
                this.loadData();
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    back() {
        this.isViewDetail = true
        this._returnData = {}
    }
}
