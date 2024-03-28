import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from "@core/services/main/main.service";
import {
    InspectionTeamDiary,
} from "../../../shared/models/plan.model";
import { PlanService } from "../../../shared/services/plan.service";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import { AutoFormRegex } from "@core/lib/auto-form-regex";

@Component({
    selector: "app-create",
    templateUrl: "./create.component.html",
    styleUrls: ["./create.component.scss"],
})
export class CreateComponent implements OnInit {
    //#region Variable

    code: string = "InspectionTeamDiary";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];

    isCreatePage: boolean = true;
    isShowLoading: boolean = false;
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    _returnData: object = {};

    _notShowingEditorFields: string[] = [
        "createdat",
        "updatedat",
        "id",
        "inspectionteam",
        // "name",
        // "department"
    ];

    dataId: string = "";
    showingData: InspectionTeamDiary = new InspectionTeamDiary();

    inspectionTeamId: string;
    //#endregion

    //#region Constructor

    constructor(
        private _mainService: MainService,
        private _authService: AuthService,
        private _activatedRoute: ActivatedRoute,
        private _toastService: ToastrService,
        private _basicService: BasicService,
        private _translateService: TranslateService,
        private _planService: PlanService
    ) {
        this._activatedRoute.params.subscribe((params) => {
            this.dataId = params.id;
            this.inspectionTeamId = params.inspectionTeamId;
        });
    }

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
        this.checkPageType();
    }

    //#endregion

    //#region Data

    private _loadObjFields() {
        this._mainService
            .getListObjFields(this.code, this.subCode, "")
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.objFields = result.data;
                        if (this.isCreatePage) {
                            this.showingData = new InspectionTeamDiary();
                            this.filterNotInputFields();
                            this._returnData['Department'].value = this._translateService.instant('inspection-team-diary-department-name')
                        } else {
                            this._loadData(this.dataId);
                        }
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

    private _loadData(id: string) {
        this._planService.getDetailInspectionTeamDiaryV2(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.showingData = result.data;
                    this.filterNotInputFields();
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

    private _create(data) {
        data["InspectionTeam"] = { id: this.inspectionTeamId };
        this._planService.createInspectionTeamDiaryV2(data).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._toastService.success(
                        this._translateService.instant(
                            "inspection-team-diary-create-success"
                        )
                    );
                    this.handleBack();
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

    private _update(id: string, data) {
        data["InspectionTeam"] = { id: this.inspectionTeamId };
        this._planService.updateInspectionTeamDiaryV2(id, data).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._toastService.success(
                        this._translateService.instant(
                            "inspection-team-diary-update-success"
                        )
                    );
                    this.handleBack();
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

    handleBack() {
        this._basicService.backToPreviousPage(
            `inspection-v2/team_v2/team/${this.inspectionTeamId}/diary`
        );
    }

    handleFormChange($event) {
        this._returnData = $event;
    }

    handleSubmit() {
        let requirementData = AutoFormProcess.checkDataRequirement(
            this._returnData
        );
        if (requirementData.isValid) {
            let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

            if (this.isCreatePage) this._create(data);
            else this._update(this.dataId, data);
        } else {
            let fields = requirementData.invalidFields.join(", ");
            this._toastService.error(
                this._translateService
                    .instant("popup-editor-error_required")
                    .replace("{fields}", fields)
            );
        }
    }

    //#endregion

    //#region Method
    checkPageType() {
        if (this.dataId) {
            this.isCreatePage = false;
        } else {
            this.isCreatePage = true;
        }
        this._loadObjFields();
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(
            this.showingData,
            this.isCreatePage,
            this.objFields,
            this._notShowingEditorFields
        );
    }

    //#endregion
}
