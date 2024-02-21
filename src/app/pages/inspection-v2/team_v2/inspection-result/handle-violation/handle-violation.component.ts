import { Component, OnInit, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@app/core/services/main/main.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-handle-violation',
    templateUrl: './handle-violation.component.html',
    styleUrls: ['./handle-violation.component.scss']
})
export class HandleViolationComponent implements OnInit {
    @ViewChild('attachDecisionFile') _uploadDecisionFile: FileUploadModalComponent;
    @ViewChild('attachReportFile') _uploadReportFile: FileUploadModalComponent;
    @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
    scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

    inspectionFileType: string = "InspectionDoc";
    code: string = "InspectionHandleViolation";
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

    listDecisions: any[] = []
    listReports: any[] = []

    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
    title: string;
    subTitle: string;
    modalType: string;

    defaultData = {
        Id: '',
        Behavior: '',
        Punishment: '',
        PunishmentDecisionNumber: '',
        Remedy: '',
        ExtraPunishment: '',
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
        this._returnData = {};
        this.showingData = null
        this.isShowButtonCreate = true
        this.listDecisions = []
        this.listReports = []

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
        this.listDecisions = [];
        this.listReports = [];
        let extendUrl = `&inspectionTeamId=${this.inspectionTeamId}&inspectionCode=${this.inspectionCode}&targetId=${this.targetId}`;
        this.teamService.getListInspectionHandleViolation("", "", "", extendUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                if (result.data.length > 0) {
                    this.isShowButtonCreate = false
                    this.showingData = result.data[0];
                    let decision = this.showingData?.decisionFiles
                    let report = this.showingData?.reportFiles

                    if (decision.length > 0) {
                        this.listDecisions.push({
                            downloadFileURI: decision[0].fileURL,
                            fileName: decision[0].fileName,
                            name: decision[0].name,
                            type: decision[0].fileType,
                            fileSize: decision[0].fileSize,
                        });
                    }
                    if (report.length > 0) {
                        this.listReports.push({
                            downloadFileURI: report[0].fileURL,
                            fileName: report[0].fileName,
                            name: report[0].name,
                            type: report[0].fileType,
                            fileSize: report[0].fileSize,
                        });
                    }
                }
                else {
                    this.showingData = this.defaultData
                    this.isShowButtonCreate = true
                    this.listDecisions = []
                    this.listReports = []
                    this._uploadReportFile.refresh()
                    this._uploadDecisionFile.refresh()
                }

            } else {
                this.showingData = this.defaultData
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onFormChange($event) {
        this._returnData = $event;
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
        this.teamService.deleteInspectionHandleViolation(id).subscribe(rs => {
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

            if (this.listDecisions.length > 0) {
                let item = this.listDecisions[0];
                data["DecisionFiles"] = [{
                    "FileName": item.fileName,
                    "Name": item.name,
                    "FileSize": item.fileSize.toString(),
                    "FileType": this.inspectionFileType,
                    "FileURL": item.downloadFileURI
                }]
            } else {
                data["DecisionFiles"] = [];
            }
            if (this.listReports.length > 0) {
                let item = this.listReports[0];
                data["ReportFiles"] = [{
                    "FileName": item.fileName,
                    "Name": item.name,
                    "FileSize": item.fileSize.toString(),
                    "FileType": this.inspectionFileType,
                    "FileURL": item.downloadFileURI
                }]
            } else {
                data["ReportFiles"] = [];
            }

            if (this.isCreatePage) this.create(data);
            else this.update(this.showingData.id, data);

        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(this.translateService.instant("popup-editor-error_required").replace('{fields}', fields))
        }
    }

    create(data: any) {
        this.teamService.createInspectionHandleViolation(data).subscribe(rs => {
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
        this.teamService.updateInspectionHandleViolation(id, data).subscribe(rs => {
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

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
    }

    back() {
        this.isViewDetail = true
        
        
    }

    openDocViewer(srcUrl: string) {
        console.log(srcUrl)
        this._viewAttachFileModal.open(srcUrl);
    }

    openDecisionFileModal() {
        let modalTitle = "Đính kèm file văn bản";
        let title = "";
        let subTitle = "";
        this._uploadDecisionFile.open(modalTitle, title, subTitle);
    }

    openReportFileModal() {
        let modalTitle = "Đính kèm file văn bản";
        let title = "";
        let subTitle = "";
        this._uploadReportFile.open(modalTitle, title, subTitle);
    }

    submitDecisionFileURL($event) {
        this.listDecisions = [...$event];
    }
    submitReportFileURL($event) {
        this.listReports = [...$event];
    }
}
