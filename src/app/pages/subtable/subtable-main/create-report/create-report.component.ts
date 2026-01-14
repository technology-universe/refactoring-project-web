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
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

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
  // _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "district", "ward","code","entcode","censorshipstatus"];
  _notShowingEditorFields: string[] = ["censorshipstatus"];
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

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
    const validObjField = this.objFields.filter(objField => objField?.[ObjectFieldShowType.Create]);
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, validObjField, this._notShowingEditorFields);
  }
  
  submit() {
    
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (requirementData.isValid) {
      if (this.parentCode) {
        // this._returnData['Code'] = {value: this.parentCode};
        // this._returnData["EntCode"] = {value: this.businessCode};
        data['Code'] = this.parentCode;
        data['EntCode'] = this.businessCode;
      }
      else {
        // this._returnData['Code'] = {value:this.businessCode ?? this.code};
        // this._returnData['BusinessCode'] = {value:this.businessCode};
        data['Code'] = this.businessCode ?? this.code;
        data['BusinessCode'] = this.businessCode;
      }
      
      // Kiểm duyệt dữ liệu từ doanh nghiệp - VTU
      data['CensorshipStatusCode'] = "0";
      
      this.create(data);

    } else {
      AutoFormProcess.showFieldErrors(requirementData, this.toast, this.translate);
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
