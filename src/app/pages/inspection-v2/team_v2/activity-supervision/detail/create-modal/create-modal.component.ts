import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { MainService } from '@app/core/services/main/main.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { environment } from '@env/environment';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-create-modal',
    templateUrl: './create-modal.component.html',
    styleUrls: ['./create-modal.component.scss']
})
export class CreateModalComponent implements OnInit {
    @Output() onClick = new EventEmitter<any>();
    @Input() size: string;
    @Input() title: string;
    @Input() isCreatePage: boolean;
    @Input() showingData: any;
    @Input() objFields: any
    @Input() type: string;
    @Input() inspActSupId: string;
    _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "inspectionteamid", 'inspectionteamv2', 'supervisor'];
    _returnData: object = {};

    @ViewChild('createModal') modal: any;
    closeResult: string;
    modalReference: NgbModalRef;

    selectBox = "inspection-team-activity-supervision-report-member"
    listUsers: any[] = []
    selectedUser: any
    loading: boolean = true;

    constructor(public authService: AuthService, public toast: ToastrService, public translate: TranslateService, private modalService: NgbModal, private mainService: MainService) {
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
    }

    ngOnInit(): void {
    }

    clickLink() {
        let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
        if (requirementData.isValid) {
            let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
            data["Supervisor"] = {
                id: this.selectedUser?.id
            }
            let emit = {
                id: this.showingData ? this.showingData.id : '',
                data: data,
                type: this.type,
                isCreatePage: this.isCreatePage
            }
            let outData = JSON.parse(JSON.stringify(emit));
            this.onClick.emit(outData);
        } else {
            let fields = requirementData.invalidFields.join(", ");
            this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
        }
    }

    open() {
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: 'modal-basic-title',
            centered: false,
            size: this.size
        });
        this.modalReference.result.then((result) => {
            this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });

        this.filterNotInputFields();
    }

    private getDismissReason(reason: any): string {
        if (reason === ModalDismissReasons.ESC) {
            return 'by pressing ESC';
        } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
            return 'by clicking on a backdrop';
        } else {
            return `with: ${reason}`;
        }
    }

    close() {
        this.modalReference.close();
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
        if (this.type == 'REPORT') {
            this.objFields.forEach(element => {
                if (element.code == "Supervisor") {
                    this.loadSupervisors(element.apiURL);
                }
            });
        }
        let users = [];
        users.push(this.showingData.supervisor)
        let user = this.transformUserDataForSelectBox(users)[0];
        this.selectBox = user.name
        this.onSelectUser(user);
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    onSelectUser($event) {
        this.selectedUser = $event
    }

    transformUserDataForSelectBox(data: any) {
        let results: any[] = [];
        for (let i = 0; i < data.length; i++) {
            if (data[i]) {
                const EMPTY_STR = "";
                let fullname = data[i].user?.lastName + " " + data[i].user?.firstName;
                let position = data[i].position?.name

                let user = {
                    id: data[i].id,
                    name: fullname,
                    content1: position !== EMPTY_STR ? position : null,
                    content2: null,
                };
                results.push(user);
            }
        }
        return results;
    }

    loadSupervisors(apiUrl: string) {
        apiUrl = apiUrl.replace('{inspectionTeamActivitySupervisionId}', this.inspActSupId).replace('{MainApiURL}/', environment.MAIN_API_URL)
        this.mainService.getListByApiUrl(apiUrl).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.listUsers = this.transformUserDataForSelectBox(result.data);
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }
}
