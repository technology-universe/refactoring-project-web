import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { BaseEntModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { FieldsService } from '@core/services/fields/fields.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { SelectboxMultiChoiceTableComponent } from '@app/reused/selectbox-multi-choice-table/selectbox-multi-choice-table.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { BusinessModalComponent } from '../business-modal/business-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('selectboxFieldId') _selectboxField: SelectboxWSearchComponent;
  @ViewChild('selectboxMultiTargetId') _selectboxTarget: SelectboxMultiChoiceTableComponent;
  @ViewChild(BusinessModalComponent) modal;

  inspectionFileType: string = "InspectionDoc"
  code: string = "InspectionPlan";
  subCode: string = "";
  objClassData: any = {
    code: "",
    subCode: "" 
  };
  objFields: ObjectFieldModel[] = [];
  entsData: BaseEntModel[] = [];

  selectboxFieldTitle: string = "global_selectbox-title";
  selectboxMultiTargetTitle: string = "inspection-plan-placeholder_target";

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnData: object = {};

  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "district", "ward", "fields", "targets"];

  dataId: string = "";
  showingData: InspectionPlanModel = new InspectionPlanModel;

  fieldsData: any; // [{id, name},...]
  fieldsApiUrl: string;
  selectedField: any; // {id, data: {code,...}}

  targetsDataList: any; // [{id, name, objClass: {name}},...]
  targetsApiUrl: string;
  selectedTarget: any = [];

  @ViewChild(FileUploadModalComponent) _uploadFileModal: FileUploadModalComponent;
  modalTitle: string = "Tải tập tin";
  title: string = "";
  subTitle: string = "";
  fileInfoUploaded: FilesUploadModel[] = [];

  constructor(
    private mainService: MainService, 
    private authService: AuthService, 
    private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, 
    public basicService: BasicService, 
    public translate: TranslateService, 
    private planService: PlanService, 
    private route: ActivatedRoute,
    private fieldsService: FieldsService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
      this.route.queryParams.subscribe(params => {
        this.objClassData.code = params.objClassCode;
        this.objClassData.subCode = params.objClassSubCode;
      });
    }

  ngOnInit(): void {
    this.checkPageType();
  }

  loadAttachFile(inspectionPlanCode) {
    this.planService.getDocByInspectionPlanCode(inspectionPlanCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        for (let item of result.data) {
          this.fileInfoUploaded.push({
            downloadFileURI: item.fileURL,
            fileName: item.fileName,
            name: item.name,
            type: item.fileType,
            fileSize: item.fileSize,
          });
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  openUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
  }

  updateURL($event) {
    this.fileInfoUploaded = [...$event];
  }

  checkPageType(){
    if (this.dataId) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
  }

  loadObjFields(){
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        this.getApiUrlDataCombobox();
        this.loadDataForFieldCombobox();

        if (this.isCreatePage) {
          this.showingData = new InspectionPlanModel;
          this.filterNotInputFields();
        }
        else {
          this.loadData(this.dataId);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadDataForFieldCombobox() {
    this.loadEntData(this.fieldsApiUrl, (data) => {
      this.fieldsData = data;

      // auto select value with selectbox Lĩnh vực 
      let selectedField = this.fieldsData.filter((item) => item.code === this.objClassData.code)[0];
      if (selectedField) {
        this._selectboxField.selectedRow(selectedField);
      }
    });
  }

  getApiUrlDataCombobox() {
    for (let field of this.objFields) {
      if (field.code == "Fields") {
        this.fieldsApiUrl = field.apiURL;
      }
      if (field.code == "Targets") {
        this.targetsApiUrl = "{MainApiURL}/BaseEnt"; // field.apiURL;
      }
    }
  }

  loadDataComboboxTarget(objClassData: any) {
    let queryParamsTarget = "";
    if (objClassData.code) queryParamsTarget += `?objClassCode=${objClassData.code}`;
    if (objClassData.subCode) queryParamsTarget += `&objClassSubCode=${objClassData.subCode}`;

    this.loadEntData(this.targetsApiUrl + queryParamsTarget, (data) => {
      this.selectboxMultiTargetTitle = "global_selectbox-multichoice-title";
      this.targetsDataList = data;
    });
  }

  onSelectField($event) {
    this.selectedField = $event.data;
    this._selectboxTarget.refresh();
    this.loadDataComboboxTarget($event.data);
  }

  onSelectTarget($event) {
    this.selectedTarget = $event;
    console.log('onSelectTarget', $event);
  }

  renderNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.objFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  loadEntData(apiUrl: string, callback: any){
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.entsData = result.data;
        callback(result.data);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getEntData(el: any){
    let entData = new BaseEntModel;
    for (let ent of this.entsData) {
      if (ent.businessCode === el.businessCode) {
        entData = ent;
        break;
      }
    }
    return entData;
  }

  loadData(id: string) {
    this.planService.readInspectionPlan(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;

        // selectField: setValue for field combobox single choice
        this._selectboxField.selectedRow(result.data.fields);

        // selectTarget: setValue for target combobox multi choice
        let targetList = [];
        for (let target of result.data.targets) {
          target["code_"] = target.code;
          target["code"] = target.businessCode;
          targetList.push(target);
        }
        this.selectedTarget = targetList;
        this.loadAttachFile(result.data.code);

        this.filterNotInputFields();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  
  back(){
    this.basicService.backToPreviousPage(`inspection/plan`);
  }

  //#region Auto Form
  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
  }
  //#endregion

  //#region submit data
  submit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) { 
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);

      data["Fields"] = { code: this.selectedField.code };
      if (this.selectedField.subCode) {
        data["Fields"].subCode = this.selectedField.subCode;
      }

      data["Targets"] = [];
      this.selectedTarget.forEach(element => {
        let ent = this.getEntData(element);
        let objBusinessCode = { 
          "BusinessCode": ent.businessCode ? ent.businessCode : ent.code
        };
        data["Targets"].push(objBusinessCode);
      });

      let filesUpload = [];
      for (let item of this.fileInfoUploaded) {
        let itemFile = {
          "InspectionPlanCode": data["Code"],
          "FileName": item.fileName,
          "Name": item.name,
          "FileSize": item.fileSize.toString(),
          "FileType": this.inspectionFileType,
          "FileURL": item.downloadFileURI
        };
        filesUpload.push(itemFile);
      }
      data["Files"] = filesUpload;

      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);
    } else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  create(data){
    this.planService.createInspectionPlan(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-plan-create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data){
    this.planService.updateInspectionPlan(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-plan-update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }

  getBussinessChoseList() {
    console.log('getBussinessChoseList');
    // Lấy danh sách chi tiết các doanh nghiệp đã chọn
    this.modal.listItem = this.selectedTarget;
    this.modal.open(this.selectedTarget)
  }
}
