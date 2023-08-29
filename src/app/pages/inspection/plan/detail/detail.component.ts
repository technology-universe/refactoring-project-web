import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { ObjectFieldModel, BaseEntModel } from '@app/shared/models/main.model';
import { PlanService } from '../../shared/services/plan.service';
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;

  code: string = "InspectionPlan";
  inspectionFileType: string = "InspectionDoc"
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel;
  notShowingFields: string[] = ["Id", "Targets", "FinishTargets","Files"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];
  attachFiles: FilesUploadModelV2[] = [];

  constructor(private mainService: MainService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private planService: PlanService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadAttachFile(inspectionPlanCode: string) {
      this.planService.getDocByInspectionPlanCode(inspectionPlanCode, this.inspectionFileType).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.attachFiles = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    loadData(id: string) {
      this.planService.readInspectionPlan(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.targets = this.showingData["targets"] ? this.showingData["targets"] : [];
          this.finishTargets = this.showingData["finishTargets"] ? this.showingData["finishTargets"] : [];
          this.loadObjFields();
          this.loadAttachFile(result.data.code);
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
  
    back(){
      this.basicService.backToPreviousPage(`inspection/plan`);
    }

    isFinishInsp(businessCode: string){
      if (this.finishTargets.includes(businessCode)) return true;
      else return false;
    }

    openDocViewer(srcUrl: string) {
      this._viewAttachFileModal.open(srcUrl);
    }

    download() {
      let ids: any = [];
      for (let i = 0; i < this.targets.length; i++) {
        ids.push(this.targets[i].id);
      }
      this.planService.getFileInspectionBussiness(ids).subscribe(res => {
        var blobURL = URL.createObjectURL(res);
        window.open(blobURL);
      }, error => {
        this.toast.error(error.message);
      });
    }
}
