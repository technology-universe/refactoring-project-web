import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { InspectionTeamModel } from '../../shared/models/team.model';
import { TeamService } from '../../shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  code: string = "InspectionTeam";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  dataId: string = "";
  showingData: InspectionTeamModel = new InspectionTeamModel;

  isShowLoading: boolean = false;

  constructor(private mainService: MainService, private authService: AuthService, private routerService: Router, private activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

    ngOnInit(): void {
      this.loadData(this.dataId);
    }
  
    loadData(id: string) {
      try {
        this.teamService.readInspectionTeam(id).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
            this.loadObjFields();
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
  
    loadObjFields(){
      try {
        this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this.setValue();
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

    setValue(){
      for (let item of this.objFields){
        for (const [key, value] of Object.entries(this.showingData)) {
          if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
        }
      }
    }
  
    renderTableNameByCode(code: string) {
      let objField = new ObjectFieldModel;
      for (let field of this.objFields){
        if (field.code.toLowerCase() === code.toLowerCase()) {
          objField = field;
          break;
        }
      }
      if (objField.name) return objField.name;
      else return code;
    }
  
    back(){
      this.basicService.backToPreviousPage(`inspection/team`);
    }

    formatDateTime(date: string) {
      return Basic.formatDateTime(date);
    }
}
