import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ViolationInspectionTeamService } from '../../shared/services/voilation-inspectionteam.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { HAVViolationModel } from '../../shared/models/violation.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { Basic } from '@app/core/lib/basic';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MainService } from '@app/core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  //#region  Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { };

  objClassCode: string = 'HAVViolationInspectionteam';
  objClassCodePerson: string = 'HAVViolationPerson';
  objClassCodeOrganization: string = 'HAVViolationOrganization';

  objClassSubCode: string = '';
  objFields: ObjectFieldModel[] = [];
  objFieldsTarget: ObjectFieldModel[] = [];
  violationFields: string[] = ["MakingRecordDate", "MakingRecordPlace", "MakingRecordReason", "Behavior", "Specified",
                               "SufferDamageTarget", "OpinionOfTarget","OpinionOfGoverment","OpinionOfSufferDamageTarget",
                               "HandOverDate"];

  dataId : string = "";
  showingData: HAVViolationModel = new HAVViolationModel;

  isEnterprise = false;
  //#endregion
  
  constructor(private authService: AuthService, private activatedRoute: ActivatedRoute, 
    public toastService: ToastrService, public basicService: BasicService, public translate: TranslateService,
    private violationInspection: ViolationInspectionTeamService, private mainService: MainService) { 
      this.activatedRoute.params.subscribe(params => {
        this.dataId = params.id;
      })
    }

  //#region Lifecycle Hook
  ngOnInit(): void {
    this.loadData(this.dataId);
  }
  //#endregion

  //#region Data
   loadData(id: string) {
    this.violationInspection.readViolationInpectionTeam(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        this._checkEnterprise(this.showingData);
        this._getObjField();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toastService.error(result.message);
      }
    }, error => {
      this.toastService.error(error.message);
    })
  }

  async _getObjField(){
    const [objFields, objFieldsTarget] = await Promise.all([
      this._getObjFieldAsync(this.objClassCode, this.objClassSubCode),
      this._getObjFieldAsync(!this.isEnterprise ? this.objClassCodePerson : this.objClassCodeOrganization, this.objClassSubCode)
    ]);

    this.objFields = objFields;
    this.objFieldsTarget = objFieldsTarget;
    this._setValue();
    
  }

  _setValue() {
    this._updateValues(this.objFields, this.showingData);
    
    if(this.isEnterprise == true){
      this._updateValues(this.objFieldsTarget, this.showingData.organization);
    }
    else{
      this._updateValues(this.objFieldsTarget, this.showingData.person);
    }
  }

private _updateValues(targetArray: any[], sourceData: any) {
  
  for (let item of targetArray) {
    for (const [key, value] of Object.entries(sourceData)) {
      
      if (item.code.toLowerCase() === key.toLowerCase()) {
        if (!item.hasOwnProperty('value')) {
          item.value = null;
        }
        item.value = value;
      }
    }
  }
}

  private _getObjFieldAsync(objClassCode: string, objClassSubCode: string): Promise<any> {
    return this.mainService
      .getListObjFields(objClassCode, objClassSubCode, "")
      .pipe(
        map((rs: ApiReturnModel) => {
          if (rs.code === 0) {
            return rs.data;
          } else {
            if (!this.authService.checkInvalidResponse(rs)) {
              this.toastService.error(rs.message);
            }
            throw new Error(rs.message);
          }
        }),
        catchError((error) => {
          this.toastService.error(error.message);
          return throwError(error);
        })
      ).toPromise();
  }

  public getViolationFields(field: string ){
    if (this.violationFields.includes(field)) return true;
        else return false;
  }

  private _checkEnterprise(source: HAVViolationModel){
    if(source.targetType){
      this.isEnterprise = source.targetType.code !== "Personal";
    }
  }
  //#endregion

  //#region Event

  tranformParticipantsData(data: any) {
    if(data != null && data.length > 0){
    let allParticipant = '';
    for(let item of data){
        allParticipant += '- Họ tên: ' + this.formatString(item.name) + "<br>" +
                  '- Chức vụ: ' + this.formatString(item.position) + "<br>" +
                  '- Đơn vị: ' + this.formatString(item.agency) + "<br>";
    }
    return allParticipant;
    }
    return ''
  }
  public back(){
    this.basicService.backToPreviousPage(`violation-management/inspectionteam-inspect`);
  }
  //#endregion

  //#region Utils
  formatString(data) {
    return (data == null ? '' : data)
}

formatDateTime(dateTimeStr: string): string {
  const date = new Date(dateTimeStr);
  const day = ('0' + date.getDate()).slice(-2);
  const month = ('0' + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}
  //#endregion
// private _getObjField(objClassCode: string, objClassSubCode: string){
  //    this._layerListService
  //     .getLayerFields(objClassCode, objClassSubCode)
  //     .subscribe(
  //       (rs) => {
  //         let result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.objFields = result.data;
  //         } else {
  //           if (!this.authService.checkInvalidResponse(result))
  //             this.toastService.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this.toastService.error(error.message);
  //       }
  //     );
  // }
}
