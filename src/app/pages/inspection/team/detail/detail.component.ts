import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionTeamModel } from '../../shared/models/team.model';
import { TeamService } from '../../shared/services/team.service';
import { ObjectFieldModel, BaseEntModel } from '@app/shared/models/main.model';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;
  
  code: string = "InspectionTeam";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionTeamModel = new InspectionTeamModel;
  notShowingFields: string[] = ["Id", "Targets", "Plan"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];
  isShowLoading: boolean = false;
  attachFiles: FilesUploadModelV2[] = [];

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadData(id: string) {
      this.teamService.readInspectionTeam(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.attachFiles = result.data.files;
          this.targets = (this.showingData["plan"] && this.showingData["plan"].targets) ? this.showingData["plan"].targets : [];
          this.finishTargets = (this.showingData["plan"] && this.showingData["plan"].finishTargets) ? this.showingData["plan"].finishTargets : [];
          this.loadObjFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  
    loadObjFields(){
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
  
    renderTableNameByCode(code: string) {
      let objField = new ObjectFieldModel;
      for (let field of this.objFields){
        if (field.code.toLowerCase() === code.toLowerCase()) {
          objField = field;
          break;
        }
      }
      if (objField.name) return objField.name;
      else return code;
    }

    renderPlanName(plan: InspectionPlanModel){
      let type = (plan.type && plan.type.name) ? plan.type.name : this.translate.instant("inspection-team-type_name");
      let fields = (plan.fields && plan.fields.name) ? plan.fields.name : this.translate.instant("inspection-team-fields_name");
      let period = plan.period ? plan.period : "";
      return plan.name = this.translate.instant("inspection-team-name").replace("{Type}", type).replace("{Fields}", fields).replace("{Period}", period);
    }
  
    back(){
      this.basicService.backToPreviousPage(`inspection/team`);
    }

    isFinishInsp(businessCode: string){
      if (this.finishTargets.includes(businessCode)) return true;
      else return false;
    }

    openDocViewer(srcUrl: string) {
      this._viewAttachFileModal.open(srcUrl);
    }
}
