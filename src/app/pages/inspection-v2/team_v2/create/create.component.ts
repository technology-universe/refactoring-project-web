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
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PlanService } from '@app/pages/inspection-v2/shared/services/plan.service';
import { Basic } from '@core/lib/basic';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModel } from '@app/reused/shared/models/reused.model';
import { ObjClassModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { ConfigModalComponent } from './config-modal/config-modal.component';
import { InspectionTeamModel, InspectionTeamV2Model,TeamMembersModelPost,TeamMembersModelGet, TeamMembersModelShow } from '@app/pages/inspection-v2/shared/models/team.model';
import { DepartmentModel, ObjTypeModel } from '@app/shared/models/layerlist.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('attachDecisionFile') _uploadDecisionFile: FileUploadModalComponent;
  @ViewChild('attachInspectionFile') _uploadInspectionFile: FileUploadModalComponent;
  @ViewChild(ConfigModalComponent) _addTeamMember: ConfigModalComponent;
  decisionFile: FilesUploadModel[] = [];
  inspectionFile: FilesUploadModel[] = [];

  inspectionFileType: string = "InspectionDoc";
  code: string = "InspectionTeamV2";
  planCode: string = "InspectionPlanV2";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[];
  _showingPlanFields: string[] = ["code", "targets", "objects", "fields", "type", "period", "start", "end"];

  isLoadFirst: boolean = true;
  isDisabledSelectBox: boolean = false;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};

  dataId: string = "";
  showingData: InspectionTeamV2Model = new InspectionTeamV2Model;
  _returnData: object = {};

  //#endregion edit feature instance
  // teammember
  teamMembers: TeamMembersModelGet[] = [];
  showTeamMembers: TeamMembersModelShow[] = [];
  positionList: ObjTypeModel[] = [];
  isConfirming: boolean = false;
  inspectionTeamMemberStatus: string
  inspectionTeamMemberReason: string

  constructor(private userService: UserService,private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute,
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService,
    private planService: PlanService, private layerListService: LayerListService) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  ngOnInit(): void {
    this.checkPageType();
    this.checkShowingEditorFields();
    this.isConfirming = false;
  }

  checkShowingEditorFields() {
    if (this.isCreatePage) {
      this._notShowingEditorFields = ["createdat", "updatedat", "id"];
    } else {
      this._notShowingEditorFields = ["createdat", "updatedat", "id", "deadline"];
    }
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        if (this.isCreatePage) {
          this.showingData = new InspectionTeamV2Model;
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

  loadData(id: string) {
    this.teamService.readInspectionTeamV2(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this.filterNotInputFields();
        this.teamMembers = result.data.inspectionTeamMembers;
        this.getPositionList();
        let decision = result.data.decisionFiles;
        let inspection = result.data.inspectionPlanFiles;
        if (decision.length > 0) {
          this.decisionFile.push({
            downloadFileURI: decision[0].fileURL,
            fileName: decision[0].fileName,
            name: decision[0].name,
            type: decision[0].fileType,
            fileSize: decision[0].fileSize,
          });
        }
        if (inspection.length > 0) {
          this.inspectionFile.push({
            downloadFileURI: inspection[0].fileURL,
            fileName: inspection[0].fileName,
            name: inspection[0].name,
            type: inspection[0].fileType,
            fileSize: inspection[0].fileSize,
          });
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  renderNameByObjFieldCode(code:string){
    return this.objFields.find(o=>o.code.toLowerCase() == code.toLowerCase()) ? 
          this.objFields.find(o=>o.code.toLowerCase() == code.toLowerCase())['name'] : '';
  }
  getPositionList(){
    this.teamService.getPosition('InspectionTeamMembers').subscribe(rs=>{
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.positionList = result.data;
        this.loadUsersAndPositions();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  loadUsersAndPositions(){
    this.teamMembers.forEach(t=>{
      if (!t.userId) return;
      this.userService.getUserDetail(t.userId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let member = {
            user: result.data,
            position: this.positionList.find(p=>p.code == t.positionCode)
          } as TeamMembersModelShow;
          this.showTeamMembers.push(member)
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    })
  }

  formatTeamMembers(data: TeamMembersModelShow[]){
    let returnData : TeamMembersModelPost[] = [];
    data.forEach(d=>{
      let formatData = {
        user:{
          id:d.user.id
        },
        position:{
          code: d.position.code
        }
      } as TeamMembersModelPost
      returnData.push(formatData)
    })
    return returnData;
  }
  
  
  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }


  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  //#endregion

  openDecisionFileModal() {
    let modalTitle = "Đính kèm file văn bản";
    let title = "";
    let subTitle = "";
    this._uploadDecisionFile.open(modalTitle, title, subTitle);
  }
  openInspectionFileModal() {
    let modalTitle = "Đính kèm file văn bản";
    let title = "";
    let subTitle = "";
    this._uploadInspectionFile.open(modalTitle, title, subTitle);
  }


  //#region submit data
  submitDecisionFileURL($event) {
    this.decisionFile = [...$event];
  }
  submitInspectionFileURL($event) {
    this.inspectionFile = [...$event];
  }

  submit() {
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.decisionFile.length > 0) {
        let item = this.decisionFile[0];
        data["DecisionFiles"] = [{
          "FileName": item.fileName,
          "Name": item.name,
          "FileSize": item.fileSize.toString(),
          "FileType": this.inspectionFileType,
          "FileURL": item.downloadFileURI
        }]
      } else {
        data["DecisionFiles"] = [];
      }
      if (this.inspectionFile.length > 0) {
        let item = this.inspectionFile[0];
        data["InspectionPlanFiles"] = [{
          "FileName": item.fileName,
          "Name": item.name,
          "FileSize": item.fileSize.toString(),
          "FileType": this.inspectionFileType,
          "FileURL": item.downloadFileURI
        }]
      } else {
        data["InspectionPlanFiles"] = [];
      }

      if (!this.isCreatePage) {
        data["Deadline"] = this.showingData.deadline;
      }
  
      // TeamMembers
      data['InspectionTeamMembers'] = this.formatTeamMembers([...this.showTeamMembers]);
      data['InspectionTeamMemberStatus'] = {
        "Code": this.inspectionTeamMemberStatus
      };
      data['InspectionTeamMemberReason'] = this.inspectionTeamMemberReason;
      if (this.isCreatePage) this.create(data);
      else this.update(this.dataId, data);

    }else {
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }

  }

  create(data) {
    this.isConfirming = true;
    this.teamService.createInspectionTeamV2(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    }, () => {
      this.isConfirming = false;
    })
  }

  update(id: string, data) {
    this.isConfirming = true;
    this.teamService.updateInspectionTeamV2(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    }, () => {
      this.isConfirming = false;
    })
  }
  //#endregion

  openTeamMemberConfig(){
    this._addTeamMember.open()
  }

  outListUser($event:any){
    // let data = JSON.parse($event)
    this.inspectionTeamMemberStatus = $event.inspectionMemberStatus;
    this.inspectionTeamMemberReason = $event.inspectionTeamMemberReason;
    this.showTeamMembers = $event.data as TeamMembersModelShow[];
    this._addTeamMember.close();
  }
  // remove members
  removeMember(data: TeamMembersModelShow){
    let index = this.showTeamMembers.findIndex(s=>s.user.id == data.user.id)
    this.showTeamMembers.splice(index, 1)
  }
  back() {
    this.basicService.backToPreviousPage(`inspection-v2/team_v2`);
  }
}
