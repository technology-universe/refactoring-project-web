import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from "@core/services/main/main.service";
import { InspectionPlanModel } from "../../shared/models/plan.model";
import { PlanService } from "../../shared/services/plan.service";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import { AutoFormRegex } from "@core/lib/auto-form-regex";
import { FieldsService } from "@core/services/fields/fields.service";
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";
import { SelectboxMultiChoiceTableComponent } from "@app/reused/selectbox-multi-choice-table/selectbox-multi-choice-table.component";

@Component({
    selector: "app-create",
    templateUrl: "./create.component.html",
    styleUrls: ["./create.component.scss"],
})
export class CreateComponent implements OnInit {
    @ViewChild("selectboxFieldId") _selectboxField: SelectboxWSearchComponent;
    @ViewChild("selectboxMultiTargetId")
    _selectboxTarget: SelectboxMultiChoiceTableComponent;
    //   @ViewChild(BusinessModalComponent) modal;

    code: string = "InspSpecObjectObjClass";
    subCode: string = "";
    objClassData: any = {
        code: "",
        subCode: "",
    };
    objFields: ObjectFieldModel[] = [];

    selectboxFieldTitle: string = "global_selectbox-title";
    selectboxMultiTargetTitle: string = "inspection-plan-placeholder_target";

    isShowLoading: boolean = false;
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    _returnData: object = {};

    _notShowingEditorFields: string[] = [
        "id",
        "objclass",
        "inspspecobjs",
    ];

    dataId: string = "";
    showingData: InspectionPlanModel = new InspectionPlanModel();

    fieldsData: any; // [{id, name},...]
    fieldsApiUrl: string;
    selectedField: any; // {id, data: {code,...}}

    targetsDataList: any; // [{id, name, objClass: {name}},...]
    targetsApiUrl: string;
    selectedTarget: any = [];

    constructor(
        private mainService: MainService,
        private authService: AuthService,
        private activatedRoute: ActivatedRoute,
        public toast: ToastrService,
        public basicService: BasicService,
        public translate: TranslateService,
        private planService: PlanService,
        private route: ActivatedRoute,
        private fieldsService: FieldsService
    ) {
        this.activatedRoute.params.subscribe((params) => {
            this.dataId = params.id;
        });
        this.route.queryParams.subscribe((params) => {
            this.objClassData.code = params.objClassCode;
            this.objClassData.subCode = params.objClassSubCode;
        });
    }

    ngOnInit(): void {
        this.checkPageType();
    }

    checkPageType() {
        this._loadObjFields();
    }

    private _loadObjFields() {
        this.mainService
            .getListObjFields(this.code, this.subCode, "")
            .subscribe(
                (rs) => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.objFields = result.data;
                        this._getApiUrlDataCombobox();
                        this._loadDataForFieldCombobox();

                        this.showingData = new InspectionPlanModel();
                        this.filterNotInputFields();
                        
                    } else {
                        if (!this.authService.checkInvalidResponse(result))
                            this.toast.error(result.message);
                    }
                },
                (error) => {
                    this.toast.error(error.message);
                }
            );
    }

    private _loadDataForFieldCombobox() {
        this._loadEntData(this.fieldsApiUrl, (data) => {
            this.fieldsData = data;

            // auto select value with selectbox Lĩnh vực
            let selectedField = this.fieldsData.filter(
                (item) => item.code === this.objClassData.code
            )[0];
            if (selectedField) {
                this._selectboxField.selectedRow(selectedField);
            }
        });
    }

    private _getApiUrlDataCombobox() {
        for (let field of this.objFields) {
            if (field.code == "ObjClass") {
                this.fieldsApiUrl = field.apiURL;
            }
            if (field.code == "InspSpecObjs") {
                const indexQueryParam = field.apiURL.indexOf('?');
                const apiUrlNoQueryParam = field.apiURL.substring(0, indexQueryParam);
                this.targetsApiUrl = apiUrlNoQueryParam;
                // this.targetsApiUrl = "{MainApiURL}/BaseEnt"; // field.apiURL;
            }
        }
    }

    private _loadDataComboboxTarget(objClassData: any) {
        let queryParamsTarget = "";
        if (objClassData.code)
            queryParamsTarget += `?objClassCode=${objClassData.code}`;
        if (objClassData.subCode)
            queryParamsTarget += `&objClassSubCode=${objClassData.subCode}`;

        this._loadEntData(this.targetsApiUrl + queryParamsTarget, (data) => {
            this.selectboxMultiTargetTitle =
                "global_selectbox-multichoice-title";
            this.targetsDataList = data;
        });
    }

    onSelectField($event) {
        this.selectedField = $event.data;
        this._selectboxTarget.refresh();
        // this.selectedTarget = []
        this._loadDataComboboxTarget($event.data);
    }

    onSelectTarget($event) {
        this.selectedTarget = $event;
    }

    renderNameByCode(code: string) {
        let objField = new ObjectFieldModel();
        for (let field of this.objFields) {
            if (field.code === code) {
                objField = field;
                break;
            }
        }
        if (objField.name) return objField.name;
        else return code;
    }

    private _loadEntData(apiUrl: string, callback: any) {
        this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    callback(result.data);
                } else {
                    if (!this.authService.checkInvalidResponse(result))
                        this.toast.error(result.message);
                }
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }

    back() {
        this.basicService.backToPreviousPage(`inspection-v2/recommend`);
    }

    //#region Auto Form
    onFormChange($event) {
        this._returnData = $event;
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(
            this.showingData,
            true,
            this.objFields,
            this._notShowingEditorFields
        );
    }
    //#endregion

    //#region submit data
    submit() {
        let requirementData = AutoFormProcess.checkDataRequirement(
            this._returnData
        );

        if (!this.selectedField) {
            requirementData.isValid = false;
            requirementData.invalidFields?.push(this.renderNameByCode("ObjClass"));
        }

        if (!this.selectedTarget?.length) {
            requirementData.isValid = false;
            requirementData.invalidFields?.push(this.renderNameByCode("InspSpecObjs"));
        }

        if (requirementData.isValid) {
            let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

            data["ObjClass"] = { code: this.selectedField.code };
            if (this.selectedField.subCode) {
                data["ObjClass"].subCode = this.selectedField.subCode;
            }

            data["InspSpecObjs"] = [];
            this.selectedTarget.forEach((element) => {
                let objBusinessCode = {
                    code: element.businessCode
                        ? element.businessCode
                        : element.code,
                };
                data["InspSpecObjs"].push(objBusinessCode);
            });

            this.create(data);
        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(
                this.translate
                    .instant("popup-editor-error_required")
                    .replace("{fields}", fields)
            );
        }
    }

    create(data) {
        this.planService.createInspectionSpecializationObjectObjClassV2(data).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(
                        this.translate.instant("inspection-object-recommend-create-success")
                    );
                    this.back();
                } else {
                    if (!this.authService.checkInvalidResponse(result))
                        this.toast.error(result.message);
                }
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }

    

    validate(
        type: string,
        value,
        maxSize: number,
        minSize: number,
        maxValue: string,
        minValue: string
    ) {
        return AutoFormRegex.AutoValidate(
            type,
            value,
            maxSize,
            minSize,
            maxValue,
            minValue
        );
    }

    calcOrderNum(index: number) {
        return (index + 1);
    }

    handleDeleteInspSpecObj(data) {
        this.selectedTarget = this.selectedTarget.filter(target => target?.id !== data?.id);
    }
}
