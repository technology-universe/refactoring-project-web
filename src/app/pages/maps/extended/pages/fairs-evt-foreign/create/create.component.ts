import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { FairsEvtForeignModel } from '../../../shared/models/extended-data.model';
import { PopupConfig } from '@reused/shared/config/popup.config';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { FieldsService } from '@core/services/fields/fields.service';
import { BaseEntModel } from '@app/shared/models/main.model';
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

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedFieldsFairsEvt;

  dataId: string = "";
  showingData: FairsEvtForeignModel = new FairsEvtForeignModel;
  currentObjFields: LayerFieldsModel[] = [];
  entsData: BaseEntModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = "";

  constructor(private extendedDataService: ExtendedDataService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private fieldsService: FieldsService) { 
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
        let apiUrl = "";
        for (let field of this.currentObjFields) {
          if (field.code == "Participatebusinesses")  {
            apiUrl = field.apiURL;
            break;
          }
        }
        if (apiUrl) this.loadEntData(apiUrl);
        if (this.isCreatePage) {
          this.showingData = new FairsEvtForeignModel;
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
    this.basicService.backToPreviousPage(`data-management/extended/${this.extendedCode}`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.currentObjFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  loadEntData(apiUrl: string){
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

  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      data["status"] = {
        code: "1"
      };
      data["NumOfEntParticipate"] = data["Participatebusinesses"] ? data["Participatebusinesses"].length + "" : "0";
      //reformat data to use BusinessCode instead Code
      if (data["Participatebusinesses"] && data["Participatebusinesses"].length > 0) {
        for (let pb of data["Participatebusinesses"]) {
          let code = pb["code"];
          let ent = this.getEntData(code);
          delete  pb["code"]; 
          pb["BusinessCode"] = ent.businessCode ? ent.businessCode : ent.code;
        }
      }
      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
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
