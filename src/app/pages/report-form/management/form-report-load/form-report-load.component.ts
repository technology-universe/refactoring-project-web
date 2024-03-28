import { Component, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel, ShapeModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateInputComponent } from '../../reused/create-input/create-input.component';
import { ReportFormService } from '../../shared/services/report-form.service';
import { ReportManagementService } from '../../shared/services/report-management.service';

@Component({
  selector: 'app-form-report-load',
  templateUrl: './form-report-load.component.html',
  styleUrls: ['./form-report-load.component.scss']
})
export class FormReportLoadComponent implements OnInit {
  @ViewChild('container') container: ViewContainerRef;
  @ViewChild(CreateInputComponent) _actionModal: CreateInputComponent;
  @Input() idForm: string;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  //delete
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "report_form-delete_title";
  subTitle: string = "report_form-delete_subtitle";
  modalType: string = "delete";

  _notShowingEditorFields: string[] = PopupConfig.notShowingFields;

  // dataId: string = "";
  reportForm;
  reportFormTemplateCode: string = "";
  showingData;
  reportTemplateId;
  reportTemplate;
  listDataType;
  listComponentUI;
  currentObjFields: ReportFormFieldsModel[] = [];
  entsData: BaseEntModel[] = [];

  dataTypes;
  selectedDataType;
  elementIndex: number;
  draggingElementControl;
  fieldDefaultSize = 12;
  fieldMinSize = 3;
  fieldMaxSize = 12;
  dataSourceStore = [];

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private fieldsService: FieldsService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.reportFormTemplateCode = params.code;
    })
    this.activatedRoute.queryParams.subscribe(params => {
      this.reportTemplateId = params.reportTemplateId;
      if (this.reportTemplateId) this._loadReportDetailData(this.reportTemplateId);
    })
  }

  //#region Load Form & Data

  ngOnInit(): void {
    this.showingData = {};
    this.checkPageType();
    this.loadData();
  }

  checkPageType() {
    if (this.reportFormTemplateCode) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
  }

  loadData() {
    this.loadDataType();
    this.loadComponentUI();
    this.loadReportForm();
  }

  private _loadReportDetailData(reportTemplateId) {
    this.reportManagementService
      .getReportTemplateById(reportTemplateId)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.reportTemplate = result.data;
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

  loadReportForm() {
    this.reportFormService.getReportForm(this.reportFormTemplateCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.reportForm = result.data;
        this.currentObjFields = this.reportFormService.customFieldReportForm(this.reportForm);

        this.filterNotInputFields();
        this.reportForm.forEach(element => {
          this.reportFormService.customDataReportForm(this._returnData, element);
          const extra = JSON.parse(element.extra);
          this.getDataSource(extra.dataSourceApi, this._returnData[element.code].idFieldParent);
          this.getDataSource(extra.dataSourceApiL1);
        });
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  loadDataType() {
    this.reportManagementService.getTypeByObjClass('ESRDataType').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDataType = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });
  }

  loadComponentUI() {    
    this.reportManagementService.getTypeByObjClass('ESRComponentUI').subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listComponentUI = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });
  }

  loadEntData(apiUrl: string) {
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entsData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/management`);
  }

  //#endregion

  //#region Render Report Form

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields, true);
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Utilities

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

  //#endregion
}
