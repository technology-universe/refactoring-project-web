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
import { ViolationLetterModalAssignComponent } from "@app/pages/violation-management/reused/modal-assign/modal-assign.component";
import { FormatDatePipe } from "@app/pages/major-handling/shared/services/format-date.pipe";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { ApiReturnModel } from "@app/shared/models/global.model";
import { ViolationInspectionTeamService } from "@app/pages/violation-management/shared/services/voilation-inspectionteam.service";
import { FileUploadModalV2Component } from "@app/reused/file-upload-modal-v2/file-upload-modal.component";

@Component({
    selector: "app-info-type",
    templateUrl: "./info-type.component.html",
    styleUrls: ["./info-type.component.scss"],
    providers: [FormatDatePipe],
})
export class InfoTypeComponent implements OnInit {
    @ViewChild(ViolationLetterModalAssignComponent)
    assignModal: ViolationLetterModalAssignComponent;
    @ViewChild("attachFileModal") _attachFileModal: FileUploadModalV2Component;

    //#region Input, Output

    @Input() violation: any;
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
    attachedFiles: any[] = [];
    fileType = "HAV_DecisionDocFile";
    data: any;
    // fileType = "AdmstrViolationPBHandlingDocFile";
    showButton: boolean;
    //#endregion

    //#region Constructor

    constructor(
        private _route: Router,
        private _authService: AuthService,
        private _toastrService: ToastrService,
        private _translateService: TranslateService,
        private _violationInspectionTeamService: ViolationInspectionTeamService,
    ) {}

    //#endregion

    //#region Lifecycle Hook

      ngOnInit(): void {
          this.objFields = [
              {
                  code: "AdmstrViolationAuthority",
                  name: "Tiêu chí thẩm quyền",
                  dataType: "ObjType",
                  apiURL: "{CatApiURL}/ObjType/byObjClass/AdmstrViolationAuthority",
                  componentUI: "Combobox(SingleChoice)",
                  seqNum: 1,
              },
              {
                code: "ViolatorAdministratives",
                name: "Đối tượng vi phạm hành chính",
                apiURL: "{MainApiURL}/ViolatorAdministrative",
                componentUI: "Combobox(MultiChoice)",
                extra: "{\"valueField\":\"id\",\"displayFields\":[\"full_name\"]}",
                seqNum: 2,
            }
          ];
          this.filterNotInputFields();
          this._getAdmstrViolationPB(this.violation.id);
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
            AutoFormProcess.showFieldErrors(requirementData, this._toastrService, this._translateService);
        }
    }
    toggleDisableSubmitImport(value: boolean) {
      if (this._attachFileModal) {
        this._attachFileModal.isDisabledSubmitImport = value;
      }
    }
    handleOpenAttachedFilesModal($event) {
      const modalTitle = "Đính kèm file";
      const title = "";
      const subTitle = "";
      this.toggleDisableSubmitImport(false)
      this._attachFileModal.open(modalTitle, title, subTitle);
  }
  handleSubmitAttachedFiles($event) {
    this.attachedFiles = [...$event];
    if (this.data.files) {
        this.data.files = [];
        const existingFiles = this.data.files;
        const files = [
            ...existingFiles,
            ...this.attachedFiles.map((attachedFile) => ({
                FileName: attachedFile.fileName,
                Name: attachedFile.name,
                FileSize: attachedFile.fileSize.toString(),
                FileType: this.fileType,
                FileURL: attachedFile.downloadFileURI,
            })),
        ];
        this.data.files = files;
    } else {
        this.data.files = this.attachedFiles.map((attachedFile) => ({
            FileName: attachedFile.fileName,
            Name: attachedFile.name,
            FileSize: attachedFile.fileSize.toString(),
            FileType: this.fileType,
            FileURL: attachedFile.downloadFileURI,
        }));
    }
    this._updateAdmstrViolationPB(this.violation.id, this.data);
}
    //#endregion

    //#region Method
    private _getAdmstrViolationPB(id) {
      this._violationInspectionTeamService.readViolationInpectionTeam(id).subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.data = result.data;
            this.attachedFiles =
                        this.data.files.map((attachedFile) => ({
                            downloadFileURI: attachedFile.fileURL,
                            fileName: attachedFile.fileName,
                            name: attachedFile.name,
                            type: attachedFile.fileType,
                            fileSize: attachedFile.fileSize,
                        })) ?? [];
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
    private _updateAdmstrViolationPB(id, data) {
      this._violationInspectionTeamService.updateViolationInpectionTeam(id, data).subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(result.message);
            this._getAdmstrViolationPB(this.violation.id);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
            this.attachedFiles = [];
        }
      );
    }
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
            this.violation,
            this.isCreatePage,
            this.objFields,
            []
        );
    }

    checkRoute() {
        const currentRoute = this._route.url;
        if (currentRoute.startsWith('/violation-management/submit-department-leader') || (currentRoute.startsWith('/violation-management/letter-handling') && currentRoute.includes('?isAssigned=true'))) {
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
