import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { InspectionTeamV2Model } from '../../shared/models/team.model';
import { Basic } from '@app/core/lib/basic';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-config-deadline-modal',
    templateUrl: './config-deadline-modal.component.html',
    styleUrls: ['./config-deadline-modal.component.scss']
})
export class ConfigDeadlineModalComponent implements OnInit {

    loading: boolean = true;

    @Output() onClick = new EventEmitter<any>();
    @Input() size: string;

    @ViewChild('changeDeadline') modal: any;
    closeResult: string;
    modalReference: NgbModalRef;

    deadline: string
    reason: string = ''
    inspectionTeamV2: any
    nowDeadline: string

    constructor(private teamService: TeamService, public authService: AuthService, public toast: ToastrService,
        public translate: TranslateService, private modalService: NgbModal, public datepipe: DatePipe) {
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
    }

    ngOnInit(): void {

    }

    clickLink() {
        let data = {
            id: this.inspectionTeamV2.id,
            name: this.inspectionTeamV2.name,
            plan: this.inspectionTeamV2.plan,
            inspection: this.inspectionTeamV2.inspection,
            inspectionPlanFiles: this.inspectionTeamV2.inspectionPlanFiles,
            decisionFiles: this.inspectionTeamV2.decisionFiles,
            inspectionTeamMembers: this.inspectionTeamV2.inspectionTeamMembers,
            decisionDocCode: this.inspectionTeamV2.decisionDocCode,
            decisionDocDate: this.inspectionTeamV2.decisionDocDate,
            references: this.inspectionTeamV2.references,
            suggestion: this.inspectionTeamV2.suggestion,
            decisionMaker: this.inspectionTeamV2.decisionMaker,
            decisionMakerPosition: this.inspectionTeamV2.decisionMakerPosition,
            contents: this.inspectionTeamV2.contents,
            tasks: this.inspectionTeamV2.tasks,
            methods: this.inspectionTeamV2.methods,
            progress: this.inspectionTeamV2.progress,
            reportModes: this.inspectionTeamV2.reportModes,
            assignments: this.inspectionTeamV2.assignments,
            facilityCondition: this.inspectionTeamV2.facilityCondition,
            notes: this.inspectionTeamV2.notes,

            deadline: this.deadline,
            deadlineChangeReason: this.reason
        };

        this.teamService.updateInspectionTeamV2(this.inspectionTeamV2.id, data).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.toast.success(this.translate.instant("inspection-team-V2-config-deadline-success"));
                this.onClick.emit()
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        })   
    }

    open(data) {
        this.reason = '';
        this.deadline = '';
        
        this.inspectionTeamV2 = data
        this.nowDeadline = Basic.formatDate(this.inspectionTeamV2.deadline)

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


        console.log(this.reason)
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

    formatDate(date) {
        const [day, month, year] = date.split('-');
        let newDate = new Date(`${year}-${month}-${day}`);
        newDate.setDate(newDate.getDate() + 1);
        return this.datepipe.transform(newDate, 'yyyy-MM-dd')
    }

    disabledButton() {
        let valid = false;
        if (!this.deadline) valid = true;
        if (this.reason == '') valid = true;
        return valid;
    }

    validateDate(deadlineDatePicker: HTMLInputElement) {
        const minDate = new Date(deadlineDatePicker.min);
        const inputDate = new Date(this.deadline);
        if (inputDate < minDate) {
            deadlineDatePicker.value = null;
            this.deadline = null;
            return;
        }
    }
}
