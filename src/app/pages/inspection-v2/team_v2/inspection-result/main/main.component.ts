import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ToastrService } from 'ngx-toastr';
import { TargetSelectionComponent } from '../target-selection/target-selection.component';
import { TargetResultComponent } from '../target-result/target-result.component';
import { Location } from '@angular/common';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { HandleViolationComponent } from '../handle-violation/handle-violation.component';
import { DocumentInformationComponent } from '../document-information/document-information.component';
import { HandleDisciplineComponent } from '../handle-discipline/handle-discipline.component';
import { HandleCriminalComponent } from '../handle-criminal/handle-criminal.component';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

    selectedData: any
    inspectionTeamId: string
    inspectionId: string
    activeUrl: string
    isSpecialization: boolean = false
    active: string;

    @ViewChild("child") targetSelectionComponent: TargetSelectionComponent
    @ViewChild(TargetResultComponent) _targetResultComponent: TargetResultComponent;
    @ViewChild(HandleViolationComponent) _handleViolationComponent: HandleViolationComponent;
    @ViewChild(DocumentInformationComponent) _docInforComponent: DocumentInformationComponent;
    @ViewChild(HandleDisciplineComponent) _handleDisciplineComponent: HandleDisciplineComponent;
    @ViewChild(HandleCriminalComponent) _handleCriminalComponent: HandleCriminalComponent;
    @ViewChild('tabset') tabset;

    constructor(private activatedRoute: ActivatedRoute, private teamService: TeamService, private authService: AuthService, private toast: ToastrService, 
            private routerService: Router, private location: Location) {
        this.activatedRoute.queryParams.subscribe(params => {
            this.inspectionId = params.inspectionId
            this.inspectionTeamId = params.inspectionTeamId
        })
    }

    ngOnInit(): void {
        //this.targetSelectionComponent.inspectionId = this.inspectionId
        //this.loadData(this.inspectionTeamId)
    }

    ngAfterViewInit(): void {
        if (!this.active) this.active = "result";
        // this.activeUrl = `${this.routerService.url}&tabCode=${this.active}`
        // this.location.replaceState(this.activeUrl);
        this.tabset.select(this.active);
    }

    changeTab($event) {
        this.active = $event.nextId;

        this.onSelectedTarget(this.selectedData)
        // this.activeUrl = `${this.routerService.url}&tabCode=${this.active}`
        // this.location.replaceState(this.activeUrl);
    }


    loadData(id: string) {
        this.teamService.readInspectionTeamV2(id).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data;
                this.inspectionId = data.inspection.id
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    onSelectedTarget(data: any) {
        if (data) {
            this.selectedData = data
            this.isSpecialization = data.isSpecialization
        }
        if (this.active == "result") {
            this._targetResultComponent.onSubscribeSelectedTarget(this.selectedData.target, this.selectedData.inspectionCode, this.inspectionTeamId);
        } else if (this.active == "violation") {
            this._handleViolationComponent.onSubscribeSelectedTarget(this.selectedData.target, this.selectedData.inspectionCode, this.inspectionTeamId);
        } else if (this.active == 'document') {
            this._docInforComponent.onSubscribeSelectedTarget(this.selectedData.target, this.selectedData.inspectionCode, this.inspectionTeamId);
        } else if (this.active == 'discipline') {
            this._handleDisciplineComponent.onSubscribeSelectedTarget(this.selectedData.target, this.selectedData.inspectionCode, this.inspectionTeamId);
        } else if (this.active == 'criminal') {
            this._handleCriminalComponent.onSubscribeSelectedTarget(this.selectedData.target, this.selectedData.inspectionCode, this.inspectionTeamId);
        }
    }

    back() {
        this.routerService.navigate([`inspection-v2/team_v2/team`], { queryParams: {} });
    }
}
