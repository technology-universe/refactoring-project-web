import { Component, OnInit } from '@angular/core';
import { LayerFieldsModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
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
import { ExtendedDataService } from '@app/pages/industrial-promotion/shared/services/extended-data.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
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

  _notShowingEditorFields: string[] = PopupConfig.notShowingExtendedSailorManage;

  dataId: string = "";
  showingData: any;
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
      this.extendedCode = this.currentMenuRoute.replace("/sys-param/", "").replace("/update/"+this.dataId, "");
    }
    else {
      this.isCreatePage = true;
      this.extendedCode = this.currentMenuRoute.replace("/sys-param/", "").replace("/create", "");
    }
    this.loadObjFieldsData();
  }

  loadObjFieldsData(){
    this.extendedDataService.getListObjFieldsByCode(this.extendedCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjFields = result.data;

        if (this.isCreatePage) {
          this.showingData = [];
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
    this.extendedDataService.getDetailByIdSysParam(layerCode, id).subscribe(rs => {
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
    this.basicService.backToPreviousPage(`sys-param/${this.extendedCode}`);
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.filterObjFields(), this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      AutoFormProcess.showFieldErrors(requirementData, this.toast, this.translate);
    }
  }

  create(data){
    this.extendedDataService.createDataSysParam(this.extendedCode, data).subscribe(rs => {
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
    this.extendedDataService.updateDataSysParam(this.extendedCode, id, data).subscribe(rs => {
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
  filterObjFields() {
    return Basic.filterObjFields(
      this.currentObjFields,
      this.isCreatePage
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }
  //#endregion

}
