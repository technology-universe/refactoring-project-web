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
import { InspectionTeamModel } from '../../shared/models/team.model';
import { TeamService } from '../../shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { Basic } from '@core/lib/basic';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('attachTextFile') _uploadAttachFile: FileUploadModalComponent;
  documentFile: FilesUploadModel[] = [];

  inspectionFileType: string = "InspectionDoc";
  code: string = "InspectionTeam";
  planCode: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  planObjFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "plan"];
  _showingPlanFields: string[] = ["code", "targets", "objects", "fields", "type", "period", "start", "end"];

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  dataId: string = "";
  showingData: InspectionTeamModel = new InspectionTeamModel;
  _returnData: object = {};

  listPlans: InspectionPlanModel[] = [];
  selectedPlanId: string = "";
  selectedPlan: InspectionPlanModel = new InspectionPlanModel;

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService, 
    private planService: PlanService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  ngOnInit(): void {
    this.checkPageType();
    this.loadListPlans();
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
        if (this.isCreatePage) {
          this.showingData = new InspectionTeamModel;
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

    this.mainService.getListObjFields(this.planCode, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.planObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(id: string) {
    this.teamService.readInspectionTeam(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this.selectedPlanId = this.showingData.plan ? this.showingData.plan.id : "";
        this.selectedPlan = this.showingData.plan ? this.showingData.plan : new InspectionPlanModel;
        this.setValue(this.selectedPlan);
        this.filterNotInputFields();    
        let item = result.data.files;
        if (item.length > 0) {
          this.documentFile.push({
            downloadFileURI: item[0].fileURL,
            fileName: item[0].fileName,
            name: item[0].name,
            type: item[0].fileType,
            fileSize: item[0].fileSize,
          });
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  
  loadListPlans(){
    this.planService.getListInspectionPlans().subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listPlans = result.data;
        for (let plan of this.listPlans) {
          let type = (plan.type && plan.type.name) ? plan.type.name : this.translate.instant("inspection-team-type_name");
          let fields = (plan.fields && plan.fields.name) ? plan.fields.name : this.translate.instant("inspection-team-fields_name");
          let period = plan.period ? plan.period : "";
          plan.name = this.translate.instant("inspection-team-name").replace("{Type}", type).replace("{Fields}", fields).replace("{Period}", period);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  back(){
    this.basicService.backToPreviousPage(`inspection/team`);
  }

  setValue(data){
    for (let item of this.planObjFields){
      for (const [key, value] of Object.entries(data)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  onSelectPlan($event) {
    this.selectedPlanId = $event.id;
    if (this.selectedPlanId) {
      this.selectedPlan = $event.data;
      this.setValue(this.selectedPlan);
    } else {
      this.selectedPlan = new InspectionPlanModel;
    }
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.planObjFields){
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }
  //#endregion

  openAttachDocFileModal() {
    let modalTitle = "Đính kèm file văn bản";
    let title = "";
    let subTitle = "";
    this._uploadAttachFile.open(modalTitle, title, subTitle);
  }

  //#region submit data
  submitAttachFileURL($event) {
    this.documentFile = [...$event];
  }

  submit(){
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this.selectedPlan.id) {
      data["Plan"] = {
        code: this.selectedPlan.code
      }
    }
    if (this.documentFile.length > 0) {
      let item = this.documentFile[0];
      data["Files"] = [{
        "InspectionPlanCode": data["Code"],
        "FileName": item.fileName,
        "Name": item.name,
        "FileSize": item.fileSize.toString(),
        "FileType": this.inspectionFileType,
        "FileURL": item.downloadFileURI
      }]
    } else {
      data["Files"] = [];
    }
    if (this.isCreatePage) this.create(data)
    else this.update(this.dataId, data)
  }

  create(data){
    this.teamService.createInspectionTeam(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data){
    this.teamService.updateInspectionTeam(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-update_success"));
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
