import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ExtendedManagementService } from '../../../shared/services/extended-management.service';
import { BasicService } from '@core/services/basic/basic.service';
import { BaseEntModel, SupportedDomesticModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _codeFieldName: string = "";
  _codeFieldValue: string = "";
  _selectedCodeForCreate: string = "";
  _selectedNameForCreate: string = "";

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFieldsSupported;

  dataId: string = "";
  showingData: SupportedDomesticModel = new SupportedDomesticModel;
  currentObjFields: LayerFieldsModel[] = [];
  allBaseEntData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = "";

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private extendedManagementService: ExtendedManagementService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.checkPageType();
    this.getListBaseEntByCode();
  }

  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute.replace("/data-management/extended/", "").replace("/create", "");
    }
    this.loadObjFieldsData();
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data;
        for (let item of this.currentObjFields){
          if (item.code == "Code") {
            this._codeFieldName = item.name;
            break;
          }
        }
        if (this.isCreatePage) {
          this.showingData = new SupportedDomesticModel;
          this.filterNotInputFields();
        }
        else {
          this.loadData(this.extendedCode, this.dataId);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(layerCode: string, id: string) {
    this.extendedDataService.getDetailById(layerCode, id).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this._codeFieldValue = this.showingData.code;
        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }
  
  back(){
    // this.routerService.navigate([`data-management/extended/${this.extendedCode}`], {queryParams: {}});
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }
  //#region baseEnt

  getListBaseEntByCode(){
    this.extendedManagementService.getListBaseEnt('TradePromotionEnt', null).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.allBaseEntData = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  onSelectionCode($event){
    this._selectedCodeForCreate = $event.data.businessCode ? $event.data.businessCode : $event.data.code;
    this._selectedNameForCreate = $event.data.name;
  }
  //#endregion

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  submit(){
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data["status"] = {
      code: "1"
    };
    data["code"] = this.isCreatePage ? this._selectedCodeForCreate : this._codeFieldValue;
    
    if (this.isCreatePage) {
      data["name"] = this._selectedNameForCreate;
      this.create(data)
    }
    else this.update(this.dataId, data)
  }

  create(data){
    this.extendedDataService.createData(this.extendedCode, data).subscribe(rs => {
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

  update(id: string, data){
    this.extendedDataService.updateData(this.extendedCode, id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("global_update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion
}
