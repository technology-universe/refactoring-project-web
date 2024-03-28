import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { MainService } from '@app/core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
@Component({
    selector: 'app-config-modal',
    templateUrl: './config-modal.component.html',
    styleUrls: ['./config-modal.component.scss']
})
export class ConfigModalComponent implements OnInit {

    loading: boolean = true;

    @Output() onClick = new EventEmitter<any>();
    @Input() size: string;

    @ViewChild('addDoc') modal: any;
    closeResult: string;
    modalReference: NgbModalRef;

    page: number = 1;
    pageSize: number = 8;
    searchKey: string = "";

    isCreatePage: boolean = true
    _returnData: object = {};

    code: string = "InspectionCriminalSignDoc";
    subCode: string = "";
    objFields: ObjectFieldModel[] = [];
    notShowingFields: string[] = ["Id", "CreatedAt", "UpdatedAt"];
    _notShowingEditorFields: string[] = ["id", "createdat", "updatedat"];

    constructor(private teamService: TeamService, public authService: AuthService, public toast: ToastrService,
        public translate: TranslateService, private modalService: NgbModal, private mainService: MainService) {
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
    }

    ngOnInit(): void {
    }
    

    clickLink() {
        let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
        if (requirementData.isValid) {
            let obj = AutoFormProcess.ProcessingDataToObject(this._returnData);
            let data = {};
            Object.keys(obj).forEach(key => {
                data[Basic.lowercaseFirstLetter(key)] = obj[key];
            });
            this.onClick.emit(data)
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
        this.loadObjFields()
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
        this.isCreatePage = true
        this._returnData = {};
    
        this.modalReference.close();
    }

    onFormChange($event) {
        this._returnData = $event;
    }

    loadObjFields() {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.objFields = result.data;
                this.filterNotInputFields()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    filterNotInputFields() {
        this._returnData = AutoFormProcess.FormatToShowing(null, true, this.objFields, this._notShowingEditorFields);
    }
}
