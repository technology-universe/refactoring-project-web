import { Component, Input, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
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
import { Basic } from '@app/core/lib/basic';
import { Subscription } from 'rxjs';
import { LocalStorageKey } from '@app/core/constant/AnyConstant';
import { AutoFormComponent } from '@app/reused/auto-form/auto-form.component';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { AgriIndFacilityModel } from '@app/pages/maps/extended/shared/models/extended-data.model';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';
import { ProcStepReportFormDetailModel, ReportFormFieldsModel } from '@app/pages/report-form/shared/models/report-form.model';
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
  isEditCoord: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  //delete
  @ViewChild(ConfirmModalComponent) _confirmModal: ConfirmModalComponent;
  title: string = "report_form-delete_title";
  subTitle: string = "report_form-delete_subtitle";
  modalType: string = "delete";

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFieldsAgriIndFacility;

  dataId: string = "";
  showingData;
  reportTemplate;
  listDataType;
  listComponentUI;
  currentObjFields: ReportFormFieldsModel[] = [];
  entsData: BaseEntModel[] = [];
  extendedCode: string = "";
  mapShape: ShapeModel = new ShapeModel;

  dataTypes;
  selectedDataType;
  elementIndex: number;
  draggingElementControl;
  fieldDefaultSize = 12;
  fieldMinSize = 3;
  fieldMaxSize = 12;
  dataSourceStore = [];

  private _subscription: Subscription;

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private fieldsService: FieldsService,
    private pubSubService: PubSubService,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    public reportFormService: ReportFormService,
    public reportManagementService: ReportManagementService,
  ) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  ngOnInit(): void {
    this.showingData = {};
    this.checkPageType();
    this.loadData();
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/update/" + this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = window.location.pathname.replace("/data-management/extended/", "").replace("/create", "");
    }
  }

  loadData() {
    this.reportManagementService.getReportTemplate(this.dataId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.reportTemplate = result.data;

        this.reportFormService.getReportForm(result.data.code).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data.map(element => {
              const newElement = { ...element };
              const extra = JSON.parse(element.extra);
              newElement.componentUI = element.componentUI.code;
              newElement.dataType = element.dataType.name;
              newElement.maxValue = element.maxSize;
              newElement.minValue = element.minSize;
              newElement.fieldSize = extra.fieldSize;
              return newElement;
            });
            this.filterNotInputFields();
            result.data.forEach(element => {
              const extra = JSON.parse(element.extra);
              this._returnData[element.code].componentUI = this._returnData[element.code].componentUi;
              this._returnData[element.code].dataType = element.dataType.name;
              this._returnData[element.code].idFieldParent = extra.idFieldParent;
              this._returnData[element.code].required = element.required;
              this._returnData[element.code].maxSize = this.convertToNumber(element.maxValue);
              this._returnData[element.code].minSize = this.convertToNumber(element.minValue);
              this._returnData[element.code].seqNum = this.convertToNumber(element.seqNum);
              this._returnData[element.code].note = extra.note;
              this._returnData[element.code].fieldSize = extra.fieldSize;
              this._returnData[element.code].dataSourceApi = extra.dataSourceApi;
              this._returnData[element.code].dataSourceCode = extra.dataSourceCode;
              this._returnData[element.code].dataSourceCodeL1 = extra.dataSourceCodeL1;
              this._returnData[element.code].dataSourceApiL1 = extra.dataSourceApiL1;
              this._returnData[element.code].dataSourceCustom = extra.dataSourceCustom;
              this._returnData[element.code].apiUrl = extra.dataSourceApi;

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
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    });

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

  back() {
    this.basicService.backToPreviousPage(`report-form/management`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields, true);
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  onClickGeoPoint() {
    this.isEditCoord = true;
  }

  onGetCoord(event) {
    this.showingData = event;
    this._returnData["Shape"].value = event.shape;
    this.isEditCoord = false;
  }
  //#endregion

  //#region submit data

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

  getEntData(code: string) {
    let entData = new BaseEntModel;
    for (let ent of this.entsData) {
      if (ent.code === code) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  generateGUID() {
    function S4() {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (S4() + S4() + "-" + S4() + "-4" + S4().substr(0, 3) + "-" + S4() + "-" + S4() + S4() + S4()).toLowerCase();
  }

  convertToNumber(value) {
    return !isNaN(Number(value)) ? Number(value) : undefined;
  }
}
