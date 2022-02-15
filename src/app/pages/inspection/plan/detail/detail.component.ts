import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { ObjectFieldModel, BaseEntModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';
import { PlanService } from '../../shared/services/plan.service';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel;
  notShowingFields: string[] = ["Id", "Targets", "FinishTargets"];
  targets: BaseEntModel[] = [];
  finishTargets: string[] = [];

  constructor(private mainService: MainService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private planService: PlanService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadData(id: string) {
      this.planService.readInspectionPlan(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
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
          this.setValue();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    setValue(){
      for (let item of this.objFields){
        for (const [key, value] of Object.entries(this.showingData)) {
          if (item.code.toLowerCase() === key.toLowerCase()) {
            if (item.componentUI === "TextArea") item.value = AutoFormProcess.formatTextArea(value);
            else item.value = value;
          }
        }
      }
      this.targets = this.showingData["targets"] ? this.showingData["targets"] : [];
      this.finishTargets = this.showingData["finishTargets"] ? this.showingData["finishTargets"] : [];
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
  
    back(){
      this.basicService.backToPreviousPage(`inspection/plan`);
    }

    formatDateTime(date: string) {
      return Basic.formatDateTime(date);
    }

    isFinishInsp(businessCode: string){
      if (this.finishTargets.includes(businessCode)) return true;
      else return false;
    }

}
