import {
    Component,
    EventEmitter,
    Input,
    OnInit,
    Output,
    ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { AutoFormProcess } from "@app/core/lib/auto-form-process";
import { AuthService } from "@app/core/services/auth/auth.service";
import { LetterService } from "@app/core/services/letter/letter.service";
import { LetterModalAssignComponent } from "@app/pages/letter-management/reused/modal-assign/modal-assign.component";
import { FormatDatePipe } from "@app/pages/major-handling/shared/services/format-date.pipe";
import { ApiReturnModel } from "@app/shared/models/global.model";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";

@Component({
    selector: "app-info-type",
    templateUrl: "./info-type.component.html",
    styleUrls: ["./info-type.component.scss"],
    providers: [FormatDatePipe],
})
export class InfoTypeComponent implements OnInit {
    @ViewChild(LetterModalAssignComponent)
    assignModal: LetterModalAssignComponent;
    //#region Input, Output

    @Input() letter: any;

    @Output() onSave = new EventEmitter<object>();

    //#endregion

    //#region Constant

    //#endregion

    //#region Variable

    scrollbarConfig: PerfectScrollbarConfigInterface = {
        suppressScrollX: false,
    };
    isCreatePage: boolean = false;
    objFields: any[] = [];
    _returnData: object = {};
    assignees: any[] = [];
    showButton: boolean;
    //#endregion

    //#region Constructor

    constructor(
        private _route: Router,
        private _authService: AuthService,
        private _letterService: LetterService,
        private _toastrService: ToastrService,
        private _translateService: TranslateService
    ) {}

    //#endregion

    //#region Lifecycle Hook

    ngOnInit(): void {
        this.objFields = [
            {
                code: "LetterProcessingCondition",
                name: "Điều kiện xử lý đơn thư",
                dataType: "ObjType",
                apiURL: "{MainApiURL}/ObjType/byObjClass/LetterProcessingCondition",
                componentUI: "Combobox(SingleChoice)",
                required: 1,
                seqNum: 1,
            },
            {
                code: "LetterType",
                name: "Danh sách loại đơn thư",
                dataType: "ObjType",
                apiURL: "{MainApiURL}/ObjType/byObjClass/LetterType",
                componentUI: "Combobox(SingleChoice)",
                parentCode: "LetterProcessingCondition",
                parentCondition: JSON.stringify(["YES"]),
                seqNum: 2,
            },
            {
                code: "LetterAuthority",
                name: "Trạng thái thẩm quyền",
                dataType: "ObjType",
                apiURL: "{MainApiURL}/ObjType/byObjClass/LetterAuthority",
                componentUI: "Combobox(SingleChoice)",
                parentCode: "LetterType",
                parentCondition: JSON.stringify([
                    "OTHER_LETTER",
                    "DENUNCIATION_LETTER",
                    "COMPLAIN_LETTER",
                    "PETITIONS_LETTER",
                ]),
                seqNum: 3,
            },
            {
                code: "LetterOrganizationAuthority",
                name: "Danh sách cơ quan có thẩm quyền giải quyết đơn thư",
                dataType: "ObjType",
                apiURL: "{MainApiURL}/ObjType/byObjClass/LetterOrganizationAuthority",
                componentUI: "Combobox(SingleChoice)",
                parentCode: "LetterAuthority",
                parentCondition: JSON.stringify(["YES"]),
                seqNum: 4,
            },
        ];
        this.filterNotInputFields();
    }

    //#endregion

    //#region Event

    handleFormChange($event) {
        const data = $event;
        Object.entries(data).forEach(([key, value]) => {
            const objField = this.objFields.find(
                (objField) => objField.code === key
            );
            if (objField.parentCode) {
                data[key].value = !data[objField.parentCode].value
                    ? null
                    : value["value"];
            } else {
                data[key].value = value["value"];
            }
        });
    }

    handleSave($event) {
        let requirementData = AutoFormProcess.checkDataRequirement(
            this._returnData
        );
        if (requirementData.isValid) {
            let data = this.getFormData();
            this.onSave.emit(data);
        } else {
            let fields = requirementData.invalidFields.join(", ");
            this._toastrService.error(
                this._translateService
                    .instant("popup-editor-error_required")
                    .replace("{fields}", fields)
            );
        }
    }
    handleOpenAssignModal($event, nextProcStepLink, item) {
        this._getPBLetterProcStepLink(nextProcStepLink, item);
    }

    handleAssign($event) {
        const data = $event;
        if (!data) return;
        this._assign(data);
    }
    //#endregion

    //#region Data
    private _assign(data) {
        this._letterService.assignPBLetterDocProcStep(data).subscribe(
            (rs) => {
                const result = rs as ApiReturnModel;
                if (result.code == 0) {
                    if (result.data.totalElements == 1) {
                        this._toastrService.success(
                            result.data.data[0].message
                        );
                        this._route.navigateByUrl(
                            "/letter-management/letter-handling"
                        );
                    } else this._toastrService.success(result.message);
                    this.assignModal?.close();
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastrService.error(result.message);
                }
            },
            (error) => {
                this._toastrService.error(error.message);
            }
        );
    }
    private _getPBLetterProcStepLink(nextProcStepLink, item) {
        const nextProcStepLinkId = nextProcStepLink?.id;
        if (!nextProcStepLinkId) return;

        this._letterService
            .getPBLetterProcStepLink(nextProcStepLinkId)
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        const procStepLink = result.data;

                        const assignLetters = [
                            {
                                LetterId: item?.id,
                                nextProcStepLinkId: nextProcStepLinkId,
                            },
                        ];
                        const procStepId = procStepLink?.target?.id;
                        this._getPBLetterProcStep(
                            procStepId,
                            nextProcStepLink,
                            item,
                            assignLetters
                        );
                    } else {
                        if (!this._authService.checkInvalidResponse(result))
                            this._toastrService.error(result.message);
                    }
                },
                (error) => {
                    this._toastrService.error(error.message);
                }
            );
    }
    private _getPBLetterProcStep(
        procStepId,
        nextProcStepLink,
        item,
        assignLetters
    ) {
        this._letterService.getPBLetterProcStep(procStepId).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this._getAssigneePBLetterDocProcStep(
                        nextProcStepLink,
                        item,
                        assignLetters
                    );
                } else {
                    if (!this._authService.checkInvalidResponse(result))
                        this._toastrService.error(result.message);
                }
            },
            (error) => {
                this._toastrService.error(error.message);
            }
        );
    }
    private _getAssigneePBLetterDocProcStep(
        nextProcStepLink,
        item,
        assignLetters
    ) {
        this._letterService
            .getAssigneePBLetterDocProcStep(nextProcStepLink?.id)
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.assignees = result.data;

                        this.assignModal.open(
                            nextProcStepLink?.name,
                            assignLetters,
                            item,
                            this.assignees
                        );
                    } else {
                        if (!this._authService.checkInvalidResponse(result))
                            this._toastrService.error(result.message);
                    }
                },
                (error) => {
                    this._toastrService.error(error.message);
                }
            );
    }
    //#endregion

    //#region Method

    isDisabled() {
        const requirementData = AutoFormProcess.checkDataRequirement(
            this._returnData
        );
        return !requirementData.isValid;
    }

    getFormData() {
        const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
        return data;
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(
            this.letter,
            this.isCreatePage,
            this.objFields,
            []
        );
        this.checkLetterHandling();
    }

    checkLetterHandling() {
        let letter = this.letter;
        if (letter && letter.letterOrganizationAuthority) {
            return true;
        }else if(letter.letterAuthority && letter.letterAuthority.code === "NO"){
                return true
        } else if(letter.letterProcessingCondition && letter.letterProcessingCondition.code === "NO"){
            return true
        }
        return false;
    }
    checkRoute() {
        const currentRoute = this._route.url;
        if (currentRoute.startsWith('/letter-management/submit-department-leader') || (currentRoute.startsWith('/letter-management/letter-handling') && currentRoute.includes('?isAssigned=true'))) {
          this.showButton = false;
        } else {
          this.showButton = true;
        }
        return this.showButton
      }    getStyle(styleUI) {
        const style = JSON.parse(styleUI);
        return style;
    }
    //#endregion
}
