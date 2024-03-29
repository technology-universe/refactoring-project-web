import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionTeamV2Model, TeamMembersModelGet, TeamMembersModelShow } from '@app/pages/inspection-v2/shared/models/team.model';
import { TeamService } from '@app/pages/inspection-v2/shared/services/team.service';
import { ObjectFieldModel, BaseEntModel } from '@app/shared/models/main.model';
import { InspectionPlanModel } from '@app/pages/inspection-v2/shared/models/plan.model';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { UsersModel } from '@app/pages/system-management/shared/models/user.model';
import { DepartmentModel, ObjTypeModel } from '@app/shared/models/layerlist.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { saveAs } from 'file-saver';
import { ConfigDeadlineModalComponent } from '../config-deadline-modal/config-deadline-modal.component';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent) _viewAttachFileModal: ViewAttachFileModalComponent;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  code: string = "InspectionTeamV2";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionTeamV2Model = new InspectionTeamV2Model;
  notShowingFields: string[] = ["Id", "InspectionPlanFiles", "DecisionFiles"];
  isShowLoading: boolean = false;
  inspectionPlanFiles: FilesUploadModelV2[] = [];
  decisionFiles: FilesUploadModelV2[] = [];
  teamMembers : TeamMembersModelGet[] = [];
  positionList: ObjTypeModel[] = [];
  showTeamMembers: TeamMembersModelShow[] = [];
  loading:boolean = true;
  constructor(private userService: UserService,private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService, private routerService: Router) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadData(id: string) {
      this.teamService.readInspectionTeamV2(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.decisionFiles = result.data.decisionFiles as FilesUploadModelV2[];
          this.inspectionPlanFiles = result.data.inspectionPlanFiles as FilesUploadModelV2[];
          this.teamMembers = result.data.inspectionTeamMembers as TeamMembersModelGet[];
          this.showTeamMembers = result.data.inspectionTeamMembers as TeamMembersModelShow[];
          this.getPositionList();
          this.loadObjFields();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
    // loadUsersAndPositions(){
    //   this.loading = true
    //   this.teamMembers.forEach(t=>{
    //     if (!t.userId) return;
    //     this.userService.getUserDetail(t.userId).subscribe(rs => {
    //       let result = rs as ApiReturnModel;
    //       if (result.code == 0) {
    //         let member = {
    //           user: result.data,
    //           position: this.positionList.find(p=>p.code == t.positionCode)
    //         } as TeamMembersModelShow;
    //         this.showTeamMembers.push(member)
    //         this.loading = false;
    //       } else {
    //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //       }
    //     }, error => {
    //       this.toast.error(error.message);
    //     })
    //   })
    // }

    getPositionList(){
      this.teamService.getPosition('InspectionTeamMembers').subscribe(rs=>{
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.positionList = result.data;
          // this.loadUsersAndPositions();
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
    loadObjFields(){
      this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
  
  
    back(){
      this.basicService.backToPreviousPage(`inspection-v2/team_v2`);
    }

    openDocViewer(srcUrl: string) {
      this._viewAttachFileModal.open(srcUrl);
    }

    handleGoToTeamMemberDiary() {
      this.routerService.navigate([`inspection-v2/team_v2/team/${this.dataId}/teamMemberDiary`], {queryParams: {}});
    }

    exportLatestMemberDiary() {
      this.teamService.getAllInspectionTeamMemberDiaryGroupBySeqNum(this.dataId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let listDiaries = result.data;
          let maxSeqNum = listDiaries.sort((a,b) => b.seqNum - a.seqNum)[0].seqNum
          // export file
          this.teamService.exportTeamMemberDiary(this.dataId, maxSeqNum).subscribe((rs) => {
            if (rs.type === 'application/json') {
              rs.text().then(text => {
                const result = JSON.parse(text);
                this.toast.error(result?.message);
              });
              return;
            }
            const date = new Date().getTime();
            const fileName = 'QuyetDinh_' + '_' + date + '.docx';
            saveAs(rs, fileName);
          },
          (error) => {
              this.toast.error(error.message);
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }

    handleGoToDeadlineDiary() {
      this.routerService.navigate([`inspection-v2/team_v2/team/${this.dataId}/deadlineDiary`], {queryParams: {}});
    }

    exportLatestDeadlineDiary() {
      let extendUrl = `&inspectionTeamId=${this.dataId}`
      this.teamService.getAllDeadlineDiary("", "", "", extendUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let listDiaries = result.data;
          let maxSeqNumId = listDiaries.sort((a,b) => b.seqNum - a.seqNum)[0].id
          // export file
          this.teamService.exportDeadlineDiary(maxSeqNumId).subscribe((rs) => {
            if (rs.type === 'application/json') {
              rs.text().then(text => {
                const result = JSON.parse(text);
                this.toast.error(result?.message);
              });
              return;
            }
            const date = new Date().getTime();
            const fileName = 'QuyetDinhGiaHan_' + '_' + date + '.docx';
            saveAs(rs, fileName);
          },
          (error) => {
              this.toast.error(error.message);
          })
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        this.toast.error(error.message);
      })
    }
}
