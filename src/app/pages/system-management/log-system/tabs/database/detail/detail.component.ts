import { Component, OnInit, ViewChild } from '@angular/core';
import { LogService } from '../../../../shared/services/log.service';
import { ActivatedRoute, Router } from '@angular/router';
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

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  actionMethod: string[] = ["CREATE", "DELETE", "UPDATE"];
  currentAction: string = "";
  logId: string;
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
    private routerService: Router, public activatedRoute: ActivatedRoute, public basicService: BasicService, private mainService: MainService) { 
      this.activatedRoute.params.subscribe(params => {
        this.logId = params.id;
      })
  }

  ngOnInit(): void {
    this.loadData()
  }

  loadData(){
    try {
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
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  getObjFields(code: string, subCode: string) {
    try {
      this.mainService.getListObjFields(code, subCode, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjFields = result.data as ObjectFieldModel[];
          if (this.beforeData["id"]) this.showingBeforeData = this.formatDataToView(this.beforeData);
          if (this.afterData["id"]) this.showingAfterData = this.formatDataToView(this.afterData);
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
    for (let field of this.listObjFields) {
      if (fieldCode.toLowerCase() === field.code.toLowerCase()) {
        name = field.name;
        componentUi = field.componentUI;
        break;
      }
    }
    return {
      label: name,
      componentUi: componentUi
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

  checkToShowTextView(value){
    if (typeof value === "string") return this.formatDateTime(value);
    if (typeof value === "number") return value;
    if (typeof value === "object") return value.name;
  }

  checkToShowShape(value){
    return value.coordinates;
  }
}
