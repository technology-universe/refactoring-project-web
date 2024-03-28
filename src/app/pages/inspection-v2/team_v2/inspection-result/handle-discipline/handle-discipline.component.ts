import { Component, OnInit, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { SelectboxWSearchUserComponent } from '@app/reused/selectbox-w-search-user/selectbox-w-search-user.component';
import { ApiReturnModel, ListPagingModel } from '@app/shared/models/global.model';
import { UserListModel } from '@app/shared/models/layerlist.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { saveAs } from 'file-saver';

@Component({
    selector: 'app-handle-discipline',
    templateUrl: './handle-discipline.component.html',
    styleUrls: ['./handle-discipline.component.scss']
})
export class HandleDisciplineComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
    @ViewChild('attachReportFile') _uploadReportFile: FileUploadModalComponent;
    @ViewChild('selectBoxUser') _selectUser: SelectboxWSearchUserComponent;

    targetId: string
    inspectionCode: string
    inspectionTeamId: string

    showingData: any[] = [];
    totalData: number = null;
    isShowLoading: boolean = false;
  
    inspectionFileType: string = "InspectionDoc";
    code: string = "InspectionDiscipline";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    notShowingFields: string[] = ["Id", "CreatedAt", "UpdatedAt"];
    _notShowingEditorFields: string[] = ["id", "createdat", "updatedat", "user"];

      //pagination
    page: number = 1;
    pageSize: number = 10;
    //search
    searchKey: string = '';
    //sort
    sort: string = '';
    sortBy: string = '';

    isCreatePage: boolean = true
    _returnData: object = {};
    isViewDetail: boolean = true

    @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
    title: string;
    subTitle: string;
    modalType: string;

    listReports: any[] = [];
    selectBox = "inspection-discipline-user-select"
    listUsers: any[] = []
    selectedUser: any
    detail: any

    constructor(private authService: AuthService, private mainService: MainService, private toast: ToastrService, private teamService: TeamService, private userService: UserService,
        private translateService: TranslateService, private basicService: BasicService) { }

    ngOnInit(): void {
    }

    onSubscribeSelectedTarget(data: any, inspectionCode: string, inspectionTeamId: string) {
        this.inspectionCode = inspectionCode;
        this.inspectionTeamId = inspectionTeamId;
        this.targetId = data.id;

        this.isViewDetail = true;

        this.loadObjFields();
        this.loadData();
    }

    loadObjFields() {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.objFields = result.data;
                this.objFields = this.objFields.filter(
                    (objField) => !this.notShowingFields.includes(objField.code)
                );
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    handleGoToCreate() {
        this.isCreatePage = true;
        this.isViewDetail = false;
        this.loadUsers()
        this.filterNotInputFields();
    }

    handleGoToEdit(data: any) {
        this.isCreatePage = false;
        this.isViewDetail = false;
        this.loadUsers()
        this.loadDetail(data.id);
    }

    handleGoToDelete(data: any) {
        this.title = "global_delete_title";
        this.subTitle = "global_delete_subtitle";
        this.modalType = "delete";
        this._deleteModal.open(data.id)
    }

    submitDelete($event) {
        let id = $event;
        this.teamService.deleteInspectionDiscipline(id).subscribe(rs => {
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

    changePage($event) {
        this.page = $event as number;
        this.loadData();
      }
    
      search($event){
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData();
      }
    
    loadData() {
        this.isShowLoading = true;
        let extendUrl = `&inspectionTeamId=${this.inspectionTeamId}&inspectionCode=${this.inspectionCode}&targetId=${this.targetId}`;
        this.teamService.getListPagingInspectionDiscipline(this.page, this.pageSize, this.sort, this.sortBy, this.searchKey, extendUrl).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data as ListPagingModel;
                this.totalData = data.totalElements;
                this.showingData = data.content;
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.isShowLoading = false;
            this.toast.error(error.message);
        })
    }

    loadDetail(id: string) {
        this.listReports = [];
        this.teamService.readInspectionDiscipline(id).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.detail = result.data;
                this.filterNotInputFields();

                if (this.detail.inspectionDisciplineDoc) {
                    this.listReports.push({
                        downloadFileURI: this.detail.inspectionDisciplineDoc.fileURL,
                        fileName: this.detail.inspectionDisciplineDoc.fileName,
                        name: this.detail.inspectionDisciplineDoc.name,
                        type: this.detail.inspectionDisciplineDoc.fileType,
                        fileSize: this.detail.inspectionDisciplineDoc.fileSize,
                    })
                }

                let users = [];
                users.push(this.detail.user)
                let user = this.transformUserDataForSelectBox(users)[0];
                this._selectUser.selectedRow(user)
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.isShowLoading = false;
            this.toast.error(error.message);
        })
    }

    renderDisplayValue(data: any, type: string) {
        if (type === 'DateTime') {
            return Basic.formatDateTime(data);
        }
        if (type === 'Date') {
            return Basic.formatDate(data);
        }
        if (['ObjClass', 'ObjType', 'District', 'Ward'].includes(type)) {
            return data?.name;
        }
        if (type === 'User') {
            return data?.lastName + ' ' + data.firstName
        }
        return data;
    }

    calcOrderNum(index: number) {
        return this.pageSize * (this.page - 1) + (index + 1);
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(this.detail, this.isCreatePage, this.objFields, this._notShowingEditorFields);
    }

    back() {
        this.isViewDetail = true;
        this.listReports = []
        this._uploadReportFile.refresh()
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

            if (this.listReports.length > 0) {
                data["inspectionDisciplineDoc"] = {
                    "FileName": this.listReports[0].fileName,
                    "Name": this.listReports[0].name,
                    "FileSize": this.listReports[0].fileSize.toString(),
                    "FileType": this.inspectionFileType,
                    "FileURL": this.listReports[0].downloadFileURI
                }    
            }
            data["user"] = {
                "id": this.selectedUser.id
            }
        
            if (this.isCreatePage) this.create(data);
            else this.update(this.detail.id, data);

        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(this.translateService.instant("popup-editor-error_required").replace('{fields}', fields))
        }
    }

    create(data: any) {
        this.teamService.createInspectionDiscipline(data).subscribe(rs => {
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
        this.teamService.updateInspectionDiscipline(id, data).subscribe(rs => {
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

    openReportFileModal() {
        let modalTitle = "Đính kèm file văn bản";
        let title = "";
        let subTitle = "";
        this._uploadReportFile.open(modalTitle, title, subTitle);
    }

    submitReportFileURL($event) {
        this.listReports = [...$event];
    }

    onSelectUser($event) {
        this.selectedUser = $event
    }

    loadUsers() {
        this.userService.getListUsers("").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listUsers = this.transformUserDataForSelectBox(result.data) as UserListModel[];
                
            } else {
              if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
          }, error => {
            this.isShowLoading = false;
            this.toast.error(error.message);
          })
    }

    transformUserDataForSelectBox(data: any) {
        let results: UserListModel[] = [];
        for (let i = 0; i < data.length; i++) {
            if (data[i]) {
                const EMPTY_STR = "";
                let fullname = data[i].lastName + " " + data[i].firstName;
                let department = data[i].department?.name;
                let position = data[i].position?.name

                let user = {
                    id: data[i].id,
                    name: fullname,
                    content1: position !== EMPTY_STR ? position : null,
                    content2: department !== EMPTY_STR ? department : null
                };
                results.push(user);
            }
        }
        return results;
    }

    handleDownloadFile(data) {
        const url = data.inspectionDisciplineDoc?.fileURL;
        const name = data.inspectionDisciplineDoc?.fileName;
        if (!url || !name) {
            this.toast.error('File không hợp lệ !');
            return;
        }
        this._downloadFile(url, name);
    }

    private _downloadFile(url, name) {
        this.basicService.downloadFileByUrl(url).subscribe(
            (res) => {
                const blobURL = URL.createObjectURL(res);
                saveAs(blobURL, name);
            },
            (error) => {
                this.toast.error(error.message);
            }
        );
    }
}
