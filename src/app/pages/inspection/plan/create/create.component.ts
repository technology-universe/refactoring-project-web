import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};


  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "district", "ward"];

  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel;

  constructor(private mainService: MainService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private planService: PlanService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.checkPageType();
  }

  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
  }

  loadObjFields(){
    try {
      this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          if (this.isCreatePage) {
            this.showingData = new InspectionPlanModel;
            this.filterNotInputFields();
          }
          else {
            this.loadData(this.dataId);
          }
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  loadData(id: string) {
    try {
      this.planService.readInspectionPlan(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  
  back(){
    this.basicService.backToPreviousPage(`inspection/plan`);
  }

  //#region Auto Form
  checkType(value){
    return typeof value;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }
  //#endregion

  //#region submit data
  submit(){
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this.isCreatePage) this.create(data);
    else this.update(this.dataId, data);
  }

  create(data){
    try {
      this.planService.createInspectionPlan(data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("inspection-plan-create_success"));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  update(id: string, data){
    try {
      this.planService.updateInspectionPlan(id, data).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant("inspection-plan-update_success"));
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  //#endregion
}
