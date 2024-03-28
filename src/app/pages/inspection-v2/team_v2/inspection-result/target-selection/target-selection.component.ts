import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerListModel, ObjClassEvent, ObjTypeModel } from '@shared/models/layerlist.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { PlanService } from '@app/pages/inspection-v2/shared/services/plan.service';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
    selector: 'app-target-selection',
    templateUrl: './target-selection.component.html',
    styleUrls: ['./target-selection.component.scss']
})
export class TargetSelectionComponent implements OnInit {

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @Input() inspectionId: string
    @Output() onSelectedTarget = new EventEmitter();

    listTargets: any[] = [];

    selectedTargetId: string = "";
    selectedTarget: any;

    //pagination
    page: number = 1;
    pageSize: number = 10;
    //search
    searchKey: string = "";
    //sort
    sort: string = "asc";
    sortBy: string = "name";
    inspectionDetail: any
    IsSpecialization: boolean = false

    constructor(private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService,
        public layerListService: LayerListService, public translate: TranslateService, private teamService: TeamService, private planService: PlanService) {
        this.activatedRoute.queryParams.subscribe(data => {
            this.searchKey = data.searchKey ? data.searchKey : "";
            this.page = data.page ? data.page : 1;
        })
    }

    ngOnInit(): void {
        this.loadData(this.searchKey);
    }

    checkActive(target: any) {
        if (this.selectedTarget) {
            if (this.selectedTarget.code == target.code) return true;
            else return false;
        } else return false;
    }

    loadData(searchKey) {
        this.planService.getDetailInspectionV2(this.inspectionId).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.inspectionDetail = result.data;
                if (this.inspectionDetail.inspectionType.code == InspectionType.ADMINISTRATIVE) {
                    this.listTargets = this.inspectionDetail.administrativeTargets
                    this.IsSpecialization = false
                } else {
                    this.listTargets = this.inspectionDetail.specializationTargets
                    this.IsSpecialization = true
                }
                // filter
                if (searchKey) {
                    this.listTargets = this.listTargets
                }

                //
                if (this.listTargets[0]) {
                    this.selectedTarget  = this.listTargets[0]
                    this.selectedTargetId = this.selectedTarget.id
                }
                let data = {
                    inspectionCode: this.inspectionDetail.code, 
                    target: this.selectedTarget,
                    isSpecialization: this.IsSpecialization
                };
                this.onSelectedTarget.emit(data);

            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    changePage($event) {
        this.page = $event as number;
    }

    onSelect(layer: any) {
        this.selectedTarget = layer;
        this.selectedTargetId = layer.id;
        //publish event
        let data = {
            inspectionCode: this.inspectionDetail.code, 
            target: this.selectedTarget,
            isSpecialization: this.IsSpecialization
        }
        this.onSelectedTarget.emit(data);
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData(this.searchKey);
    }

    checkAvatarUrl(str: string) {
        if (str) return true;
        else return false;
    }
}