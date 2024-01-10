import { Component, OnInit, ViewChild } from '@angular/core';
import { LogService } from '../../../../shared/services/log.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel } from '@shared/models/global.model';
import { SysUserLogModel } from '../../../../shared/models/log.model';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  readonly MODEL_TYPE = ModelType;
  actionMethod: string[] = ["CREATE", "DELETE", "UPDATE"];
  currentAction: string = "";
  logId: string;
  objClassModelType: ModelType;
  logDetail: SysUserLogModel = new SysUserLogModel;
  //delete modal
  @ViewChild(ConfirmModalComponent) deleteModal;
  title: string;
  subTitle: string;
  modalType: string;

  listObjFields: ObjectFieldModel[] = [];
  beforeData: object = {};
  afterData: object = {};
  showingBeforeData: object = {};
  showingAfterData: object = {};

  constructor(public authService: AuthService, public logService: LogService, public toast: ToastrService, public translate: TranslateService,
    public activatedRoute: ActivatedRoute, public basicService: BasicService, private mainService: MainService, private dynamicService: DynamicService) {
      this.activatedRoute.params.subscribe(params => {
        this.logId = params.id;
      })
      this.activatedRoute.queryParams.subscribe(params => {
        this.objClassModelType = params.objClassModelType;
      })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    this.logService.getSystemLogDetail(this.logId).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.logDetail = result.data;
        this.currentAction = this.logDetail.action ? this.logDetail.action.code : "";
        this.getObjFields(this.logDetail.objClass.code, this.logDetail.objClass.subCode ? this.logDetail.objClass.code : "");
        if (this.logDetail.dataBefore && Basic.checkValidJSONString(this.logDetail.dataBefore)) this.beforeData = JSON.parse(this.logDetail.dataBefore);
        if (this.logDetail.dataAfter && Basic.checkValidJSONString(this.logDetail.dataAfter)) this.afterData = JSON.parse(this.logDetail.dataAfter);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getObjFields(code: string, subCode: string) {
    const api = this.objClassModelType === ModelType.Dynamic ? this.dynamicService.getListViewObjectField('seqNum', 'asc', code, 'true') : this.mainService.getListObjFields(code, subCode, "");
    api.subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listObjFields = result.data as ObjectFieldModel[];
        if (this.beforeData["id"] || this.beforeData["Id"]) this.showingBeforeData = this.formatDataToView(this.beforeData);
        if (this.afterData["id"] || this.afterData["Id"]) this.showingAfterData = this.formatDataToView(this.afterData);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  formatDataToView(data){
    let obj = {}
    for (const [key, value] of Object.entries(data)) {
      let returnData = this.getFieldsName(key);
      returnData['value'] = value;
      obj[key] = returnData;
    }
    return obj;
  }

  getFieldsName(fieldCode: string) {
    let name = "";
    let componentUi = "";
    let dataType = "";
    for (let field of this.listObjFields) {
      if (fieldCode.toLowerCase() === field.code.toLowerCase()) {
        name = field.name;
        componentUi = field.componentUI;
        dataType = field.dataType;
        break;
      }
    }
    return {
      label: name,
      componentUi: componentUi,
      dataType: dataType
    };
  }

  back(){
    this.basicService.backToPreviousPage('system-management/log/database')
  }

  formatDateTime(date: string){
    return Basic.formatDateTime(date);
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }

  checkToShowCombobox(value){
    if (value.name) return value.name;
    if (value.code) return value.code;
    return this.translate.instant('global_no-infor');
  }

  checkToShowTextView(dataType: string, value){
    if (dataType === "string" || dataType === "float" || dataType === "int" || dataType === "double") return value;
    if (dataType === "DateTime") return this.formatDateTime(value);
    if (dataType === "Date") return this.formatDate(value);
    if (typeof value === "object") return value.name;
  }

  checkToShowShape(value){
    return value.coordinates;
  }
}
