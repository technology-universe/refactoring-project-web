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
import { BaseEntModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { FieldsService } from '@core/services/fields/fields.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  code: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  entsData: BaseEntModel[] = [];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "district", "ward", "fields", "targets"];

  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel;

  fieldsData: any; // {id, name}
  fieldsApiUrl: string;

  targetsData: any; // {id, name}
  targetsApiUrl: string;

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, 
    private planService: PlanService, private fieldsService: FieldsService) { 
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
    this.loadEntData(this.fieldsApiUrl, (data) => {
      this.fieldsData = data;
      console.log("fieldsData: ", this.fieldsData)
    });
    // this.loadEntData(field.apiURL, (data) => {
    //   this.targetsData = data;
    //   console.log("targetsData: ", this.targetsData)
    // })
  }

  loadObjFields(){
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        this.getApiUrlDataCombobox();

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
      this.toast.error(error.message);
    })
  }

  getApiUrlDataCombobox() {
    for (let field of this.objFields) {
      if (field.code == "Fields") { 
        this.fieldsApiUrl = field.apiURL;
      }
      if (field.code == "Targets") {
        this.targetsApiUrl = field.apiURL;
      }
    }
  }

  onSelectField($event) {
    console.log("select field: ", $event);
  }

  onSelectTarget($event) {
    console.log("select target: ", $event);
  }

  renderNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  loadEntData(apiUrl: string, callback: any){
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entsData = result.data;
        callback(result.data);
        debugger
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getEntData(code: string){
    let entData = new BaseEntModel;
    for (let ent of this.entsData) {
      if (ent.code === code) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  loadData(id: string) {
    this.planService.readInspectionPlan(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this.filterNotInputFields();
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

  //#region Auto Form
  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
    debugger
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      //reformat data to use BusinessCode instead Code
      if (data["Targets"] && data["Targets"].length > 0) {
        for (let target of data["Targets"]) {
          let code = target["code"];
          let ent = this.getEntData(code);
          delete  target["code"]; 
          target["BusinessCode"] = ent.businessCode ? ent.businessCode : ent.code;
        }
      }
      debugger

      // if (this.isCreatePage) this.create(data);
      // else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    this.planService.createInspectionPlan(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-plan-create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data){
    this.planService.updateInspectionPlan(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-plan-update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion
}
