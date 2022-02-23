import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { InspectionPlanModel } from '../../share/subtable.model';
import { SubtableService } from '../../share/subtable.service';

@Component({
  selector: 'app-create-report',
  templateUrl: './create-report.component.html',
  styleUrls: ['./create-report.component.scss']
})
export class CreateReportComponent implements OnInit {
  _returnData: any;
  isCreatePage: boolean = true;
  objFields: any[];
  code: string = '';
  subCode: string = '';
  showingData: any;
  businessCode: string
  parentCode: string
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "district", "ward","code","entcode"];
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  constructor(private routerService: Router,
    private subtableService: SubtableService,
    public translate: TranslateService,
    public toast: ToastrService,
    private authService: AuthService,
    private routerActive: ActivatedRoute
  ) {
    this.routerActive.queryParams.subscribe(param => {
      this.code = param.code;
      this.subCode = param.subCode;
      this.businessCode = param.businessCode;
      this.parentCode = param.parentCode ? param.parentCode : ''
    })
  }

  ngOnInit(): void {
    this.loadObjFields()
  }
  loadObjFields() {
    this.subtableService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        this.showingData = new InspectionPlanModel;
        this.filterNotInputFields();
        // let apiUrl = "";
        // for (let field of this.objFields) {
        //   if (field.code == "Targets")  {
        //     apiUrl = field.apiURL;
        //     break;
        //   }
        // }
        // if (apiUrl) this.loadEntData(apiUrl)
        // if (this.isCreatePage) {
        //   this.showingData = new InspectionPlanModel;
        //   this.filterNotInputFields();
        // }
        // else {
        //   this.loadData(this.dataId);
        // }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#region Validate Input
  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }
  //#endregion

  onFormChange($event) {
    this._returnData = $event;
  }
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);

  }
  submit() {

    console.log(this._returnData)
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      if (this.parentCode) {
        this._returnData['Code'] = {value: this.parentCode};
        this._returnData["EntCode"] = {value: this.businessCode}
        // this._returnData.Code.value = this.parentCode;
      }
      else {
        this._returnData['Code'] = {value:this.businessCode}
      }
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      this.create(data);

      //reformat data to use BusinessCode instead Code
      // if (data["Targets"] && data["Targets"].length > 0) {
      //   for (let target of data["Targets"]) {
      //     let code = target["code"];
      //     let ent = this.getEntData(code);
      //     delete  target["code"]; 
      //     target["BusinessCode"] = ent.businessCode ? ent.businessCode : ent.code;
      //   }
      // }
      // if (this.isCreatePage) this.create(data);
      // else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data) {
    this.subtableService.createEntReport(data, this.code, this.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  back() {
    this.routerService.navigate(['/business-report'])
  }
}
