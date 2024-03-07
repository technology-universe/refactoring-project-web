import { Component, ElementRef, OnInit, ViewChild, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ReportFormService } from '@app/pages/report-form/shared/services/report-form.service';
import { ReportManagementService } from '@app/pages/report-form/shared/services/report-management.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { BaseEntModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-report-form',
  templateUrl: './report-form.component.html',
  styleUrls: ['./report-form.component.scss']
})
export class ReportFormComponent implements OnInit, AfterViewChecked {
  @ViewChild("formInput") _formInput: ElementRef<HTMLElement>;
  _returnData: object = {};
  currentObjFields: ReportFormFieldsModel[] = [];
  dataId: string = "";
  reportFormTemplateCode: string = "";
  businessCode: string = "";
  isDisabledForm: boolean = true;
  dataSourceStore = [];
  reportFormId;
  reportForm;
  reportTemplate;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public translate: TranslateService,
    public toast: ToastrService,
    public basicService: BasicService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })

    this.activatedRoute.queryParams.subscribe(params => {
      this.reportFormTemplateCode = params.reportFormTemplateCode;
      this.businessCode = params.businessCode;
      this.reportFormId = params.reportFormId;
    })
  }
  baseEntData: BaseEntModel = new BaseEntModel;


  ngOnInit(): void {
    this.loadData();
    this.getReportAssignmentData();
  }

  ngAfterViewChecked() {    
    this.disableForm(this.isDisabledForm);
  }

  setData(data) {
    this.baseEntData = data;
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/aggregation/business-list?reportTemplateCode=` + this.reportFormTemplateCode);
  }

  loadData() {
    this.loadReportForm();
  }

  loadReportForm() {
    this.reportFormService.getReportForm(this.reportFormTemplateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = this.reportFormService.customFieldReportForm(result.data);

        this.filterNotInputFields();
        result.data.forEach(element => {
          this.reportFormService.customDataReportForm(this._returnData, element);
          const extra = JSON.parse(element.extra);
          this.getDataSource(extra.dataSourceApi, this._returnData[element.code].idFieldParent);
          this.getDataSource(extra.dataSourceApiL1);
        });

        this.loadReportFormData();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadReportFormData() {
    this.reportFormService.getReportFormData(this.reportFormTemplateCode, this.businessCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        result.data.forEach(element => {
          try {
            const json = JSON.parse(element.value);
            if (this._returnData[element.reportDesignCode].componentUI === 'Combobox(SingleChoice)') {
              this._returnData[element.reportDesignCode].value = json;
            } else if (this._returnData[element.reportDesignCode].componentUI === 'Combobox(MultiChoice)') {
              this._returnData[element.reportDesignCode].value = json.map(ele => ele.code);
            } else {
              this._returnData[element.reportDesignCode].value = json;
            }
          } catch (error) {
            this._returnData[element.reportDesignCode].value = element.value;
          }
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getReportAssignmentData() {
    if (!this.reportFormId) return;
    this.reportFormService.getReportAssignmentById(this.reportFormId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.reportForm = result.data;
        const reportTemplateId = this.reportForm?.reportTemplate?.id;
        if (reportTemplateId) this._loadReportDetailData(reportTemplateId);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  private _loadReportDetailData(reportTemplateId) {
    this.reportManagementService
      .getReportTemplateById(reportTemplateId)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.reportTemplate = result.data;
            if (this.reportForm) this.reportForm.reportTemplate = this.reportTemplate;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing({}, true, this.currentObjFields, [], true);
  }

  async getDataSource(url: string, idFieldParent: string = '') {
    let apiUrl = url;
    if (!apiUrl) return;

    if (idFieldParent) {
      const valueFieldParent = this._returnData[idFieldParent]?.value?.code || this._returnData[idFieldParent]?.value;

      if (!valueFieldParent) return;
      
      apiUrl = apiUrl
                    .replace('District', 'District/of/' + valueFieldParent)
                    .replace('Ward', 'Ward/of/' + valueFieldParent);
    } else {
      const dataSource = this.dataSourceStore.find(element => element.url === apiUrl);
      if (dataSource?.data) return dataSource;
    }


    const result = await this.fieldsService.getSelectboxForPopupEditor(apiUrl).toPromise();    
    if (result['code'] !== 0) return;
  }

  disableForm(disabled: boolean) {
    const elements = (this._formInput.nativeElement as any).elements;    
    for (var i = 0, len = elements.length; i < len; ++i) {
      if (elements[i].id === 'dropdownMultiSelectbox') continue;
      elements[i].disabled = disabled;
    }
  }

  isDynamicForm() {
    return Object.keys(this._returnData).length === 0;
  }
}
