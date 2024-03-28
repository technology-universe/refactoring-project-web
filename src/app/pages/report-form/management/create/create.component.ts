import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from "@shared/models/global.model";
import { AuthService } from "@app/core/services/auth/auth.service";
import { ToastrService } from "ngx-toastr";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { TranslateService } from "@ngx-translate/core";
import { BasicService } from "@core/services/basic/basic.service";
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from "@core/services/main/main.service";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import { FilesUploadModel, FilesUploadModelV2 } from "@app/reused/shared/models/reused.model";
import { FileUploadModalComponent } from "@app/reused/file-upload-modal/file-upload-modal.component";
import { ReportManagementService } from "../../shared/services/report-management.service";
import { FieldsService } from "@app/core/services/fields/fields.service";
import { tap } from 'rxjs/operators';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
    @ViewChild("fileInfoExcelChild") _uploadFileExcel: FileUploadModalComponent;
    @ViewChild("fileInfoWordChild") _uploadFileWord: FileUploadModalComponent;

    code: string = "ESRReportTemplate";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    reportFileType: string = "ESRReportTemplate";

    isCreatePage: boolean = true;
    isShowLoading: boolean = false;
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    _returnData: object = {};
    _statusData: [] = [];
    _statusUrl: string = ""
    selectedStatusData: string = "";

    _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "wordtemplateurl", "exceltemplateurl","status"];

    dataId: string = "";
    showingData: any;
    fileExcelUpload: File[] = [];
    fileExcelUploaded: FilesUploadModelV2[] = [];
    fileWordUpload: File[] = [];
    fileWordUploaded: FilesUploadModelV2[] = [];

    constructor(
        private mainService: MainService,
        private authService: AuthService,
        private activatedRoute: ActivatedRoute,
        public toast: ToastrService,
        public basicService: BasicService,
        public fieldsService: FieldsService,
        public translate: TranslateService,
        public reportManagementService: ReportManagementService
    ) {
        this.activatedRoute.params.subscribe((params) => {
            this.dataId = params.id;
        });
    }

    ngOnInit(): void {
        this.checkPageType();
    }

    checkPageType() {
        if (this.dataId) {
            this.isCreatePage = false;
        } else {
            this.isCreatePage = true;
        }
        this.loadObjFields();
    }

    loadObjFields() {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.objFields = result.data;

                    if(!this.isCreatePage)
                    {
                        let indexStatus = this.objFields.findIndex(x => x.code === 'Status');
                        let dataStatustmp = this.objFields[indexStatus];
                        this._statusUrl = dataStatustmp.apiURL;
                        this.loadStatusData(this._statusUrl);

                    }

                    if (this.isCreatePage) {
                        this.showingData = null; // new SurveyPlanModel();
                        this.filterNotInputFields();
                    } else {
                        this.loadData(this.dataId);
                    }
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

    loadStatusData(apiUrl) {
        this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let tmpLst = result.data.filter(function (item) {
                    return item.code !== "1";
                });
                this._statusData = tmpLst;
            }
        })
    }

    loadData(id: string) {
        this.reportManagementService.getReportTemplateById(id).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;

                if (result.code == 0) {
                    this.showingData = result.data;
                    if (this.showingData.excelTemplateURL && this.showingData.excelTemplateURL !== "") {
                        this.fileExcelUploaded.push({
                            downloadFileURI: this.showingData.excelTemplateURL,
                            fileURL: this.showingData.excelTemplateURL,
                            fileName: this.showingData.excelTemplateURL,
                            name: this.showingData.excelTemplateURL,
                            type: "",
                            fileSize: '',
                        });
                    }
                    if (this.showingData.wordTemplateURL && this.showingData.wordTemplateURL !== "") {
                        this.fileWordUploaded.push({
                            downloadFileURI: this.showingData.wordTemplateURL,
                            fileURL: this.showingData.wordTemplateURL,
                            fileName: this.showingData.wordTemplateURL,
                            name: this.showingData.wordTemplateURL,
                            type: "",
                            fileSize: '',
                        });
                    }
                    this.selectedStatusData = this.showingData.status.code;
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

    back() {
        this.basicService.backToPreviousPage(`report-form/management`);
    }

    openUploadFileExcel() {
        let modalTitle = "Tải tập tin mẫu Excel";
        let title = "";
        let subTitle = "";
        this._uploadFileExcel.open(modalTitle, title, subTitle);
    }

    openUploadFileWord() {
        let modalTitle = "Tải tập tin mẫu Word";
        let title = "";
        let subTitle = "";
        this._uploadFileWord.open(modalTitle, title, subTitle);
    }

    updateExcelFile($event) {
        this.fileExcelUpload = [...$event.fileUpload];
        this.fileExcelUploaded = [...$event.fileUploaded];
    }

    updateWordFile($event) {
        this.fileWordUpload = [...$event.fileUpload];
        this.fileWordUploaded = [...$event.fileUploaded];
    }

    //#region Auto Form
    renderNameByCode(code: string) {
        let objField = new ObjectFieldModel;
        for (let field of this.objFields) {
            if (field.code === code) {
                objField = field;
                break;
            }
        }
        if (objField.name) return objField.name;
        else return code;
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    filterNotInputFields() {

        this._returnData = AutoFormProcess.FormatToShowing(
            this.showingData,
            this.isCreatePage,
            this.objFields,
            this._notShowingEditorFields,
            true
        );

    }
    //#endregion
    onChangeDataStatus($event) {
        this.selectedStatusData = $event;
    }


    //#region submit data
    async handleSubmit(){
        let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
        if (requirementData.isValid) {
            if (this.fileExcelUpload.length > 0) {
                const resultExcel = await this.reportManagementService.uploadFile(this.fileExcelUpload, this.reportFileType).pipe(tap(rs => {
                    const result = rs as ApiReturnModel;
                    if (result?.code !== 0) {
                        this.toast.error(
                            this.translate
                                .instant(result?.message)
                        );
                    }
                })).toPromise();
                this.fileExcelUploaded.forEach(fud => {
                  if(!fud.fileURL){
                    fud.fileURL = resultExcel['data'].find(rf => rf.name == fud.fileName)?.downloadFileURI;
                  }
                })
            }
            if (this.fileWordUpload.length > 0) {
                const resultWord = await this.reportManagementService.uploadFile(this.fileWordUpload, this.reportFileType).pipe(tap(rs => {
                    const result = rs as ApiReturnModel;
                    if (result?.code !== 0) {
                        this.toast.error(
                            this.translate
                                .instant(result?.message)
                        );
                    }
                })).toPromise();
                this.fileWordUploaded.forEach(fud => {
                  if(!fud.fileURL){
                    fud.fileURL = resultWord['data'].find(rf => rf.name == fud.fileName)?.downloadFileURI;
                  }
                })
            }
            this.submitData(); 
        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(
                this.translate
                    .instant("popup-editor-error_required")
                    .replace("{fields}", fields)
            );
        }
    }
    submitData(){
        let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
        data["excelTemplateURL"] = (this.fileExcelUploaded.length > 0) ? this.fileExcelUploaded[0].fileURL : "";
        data["wordTemplateURL"] = (this.fileWordUploaded.length > 0) ? this.fileWordUploaded[0].fileURL : "";
        data['Status'] =  {
            code: this.selectedStatusData === "" ? "0" : this.selectedStatusData
        }
        if (this.isCreatePage) this.create(data);
        else this.update(this.dataId, data);
    }
    
    async submit() {
        await this.handleSubmit();
    }

    create(data) {
        this.reportManagementService.createReportTemplate(data).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(
                        this.translate.instant("inspection-plan-create_success")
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

    update(id: string, data) {
        this.reportManagementService.editReportTemplate(id, data).subscribe(
            (rs) => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.toast.success(
                        this.translate.instant("inspection-plan-update_success")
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
    //#endregion
}
