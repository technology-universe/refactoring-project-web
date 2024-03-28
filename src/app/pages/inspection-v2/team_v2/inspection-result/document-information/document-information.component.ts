import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@app/core/services/main/main.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
	selector: 'app-document-information',
	templateUrl: './document-information.component.html',
	styleUrls: ['./document-information.component.scss']
})
export class DocumentInformationComponent implements OnInit {
    @ViewChild('inspectionReportFile') _uploadInspectionFile: FileUploadModalComponent;
    @ViewChild('publishReportFile') _uploadPublishFile: FileUploadModalComponent;
    scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };

    inspectionFileType: string = "InspectionDoc";

	targetId: string
    inspectionCode: string
    inspectionTeamId: string

    listInspectionReports: any[] = []
    listPublishReports: any[] = []

    checkInspectionReport: boolean = false
    checkPulishReport: boolean = false
	constructor(private authService: AuthService, private mainService: MainService, private toast: ToastrService, private teamService: TeamService,
        private translateService: TranslateService) { }

	ngOnInit(): void {
	}

	onSubscribeSelectedTarget(data: any, inspectionCode: string, inspectionTeamId: string) {
        this.inspectionCode = inspectionCode;
        this.inspectionTeamId = inspectionTeamId;
        this.targetId = data.id;

		this.listInspectionReports = [];
        this.listPublishReports = [];
        this._uploadInspectionFile.refresh()
        this._uploadPublishFile.refresh()

        this.loadData('INSPECTION_REPORT');
        this.loadData('PUBLISH_REPORT');
    }

	loadData(inspectionDocType: string) {
        let extendUrl = `&inspectionTeamId=${this.inspectionTeamId}&inspectionCode=${this.inspectionCode}&targetId=${this.targetId}&inspectionDocType=${inspectionDocType}`;
		this.teamService.getListInspectionResultDoc("", "", "", extendUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data
                if (inspectionDocType == 'INSPECTION_REPORT'){
                    if (data.length > 0) {
                        this.listInspectionReports.push({
                            downloadFileURI: data[0].fileURL,
                            fileName: data[0].fileName,
                            name: data[0].name,
                            type: data[0].fileType,
                            fileSize: data[0].fileSize,
                        });
                    }
                }
                else {
                    if (data.length > 0) {
                        this.listPublishReports.push({
                            downloadFileURI: data[0].fileURL,
                            fileName: data[0].fileName,
                            name: data[0].name,
                            type: data[0].fileType,
                            fileSize: data[0].fileSize,
                        });
                    }
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
	}

	openInspectionReportFileModal() {
        let modalTitle = "Đính kèm file văn bản";
        let title = "";
        let subTitle = "";
        this._uploadInspectionFile.open(modalTitle, title, subTitle);
    }
    openPublishReportFileModal() {
        let modalTitle = "Đính kèm file văn bản";
        let title = "";
        let subTitle = "";
        this._uploadPublishFile.open(modalTitle, title, subTitle);
    }

	submitInspectionReportFileURL($event) {
        this.listInspectionReports = [...$event];
    }
    submitPublishReportFileURL($event) {
        this.listPublishReports = [...$event];
    }

	submitFile() {
        let listInspection = []
        let listPublish = []
        //
        this.listInspectionReports.forEach(item => {
			let reqObject = {
                "FileName": item.fileName,
                "Name": item.name,
                "FileSize": item.fileSize.toString(),
                "FileType": this.inspectionFileType,
                "FileURL": item.downloadFileURI,
                "inspectionTeam": {
                    id: this.inspectionTeamId
                },
                "inspection": {
                    code: this.inspectionCode
                },
                "inspectionTarget": {
                    targetId: this.targetId
                },
                "docType": {
                    code: 'INSPECTION_REPORT'
                }
            }
            listInspection.push(reqObject);
		});
        let inspectionReportObj = {
            "inspectionTeam": {
                id: this.inspectionTeamId
            },
            "inspection": {
                code: this.inspectionCode
            },
            "inspectionTarget": {
                targetId: this.targetId
            },
            "docType": {
                code: 'INSPECTION_REPORT'
            },
            "list": listInspection
        }

        // create one
        this.listPublishReports.forEach(item => {
			let reqObject = {
                "FileName": item.fileName,
                "Name": item.name,
                "FileSize": item.fileSize.toString(),
                "FileType": this.inspectionFileType,
                "FileURL": item.downloadFileURI,
                "inspectionTeam": {
                    id: this.inspectionTeamId
                },
                "inspection": {
                    code: this.inspectionCode
                },
                "inspectionTarget": {
                    targetId: this.targetId
                },
                "docType": {
                    code: 'PUBLISH_REPORT'
                }
            }
            listPublish.push(reqObject);
		});
        let publishReportObj = {
            "inspectionTeam": {
                id: this.inspectionTeamId
            },
            "inspection": {
                code: this.inspectionCode
            },
            "inspectionTarget": {
                targetId: this.targetId
            },
            "docType": {
                code: 'PUBLISH_REPORT'
            },
            "list": listPublish
        }


        this.createList(inspectionReportObj);
        this.createList(publishReportObj);
	} 

    createList(data: any) {
        this.teamService.createInspectionResultDocs(data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translateService.instant('global_confirm_success'))
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
}
