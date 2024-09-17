import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { HAVViolationModel } from '../../shared/models/violation.model';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { ViolationInspectionTeamService } from '../../shared/services/voilation-inspectionteam.service';
import { TeammemberModalComponent } from './teammember-modal/teammember-modal/teammember-modal.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region I/O
  @ViewChild(TeammemberModalComponent)
  _addParticipants: TeammemberModalComponent;
  //#endregion

  //#region Variable
  objClassSubCode: string = '';
  objClassCode: string = 'HAV_Violations';
  objClassCodePerson: string = 'HAVViolationPerson';
  objClassCodeOrganization: string = 'HAVViolationOrganization';
  objFields: ObjectFieldModel[] = [];
  objFieldsPerson: ObjectFieldModel[] = [];
  objFieldsOrganization: ObjectFieldModel[] = [];

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  _returnDataTarget: object = {};
  _returnDataViolation: object = {};
  _notShowingEditorPerson: string[] = [
    'id',
    'violation',
    'createdAt',
    'updatedAt',
    'appliedFields',
  ];
  _notShowingEditorViolation: string[] = [
    'id',
    'targettype',
    'organization',
    'person',
    'participants',
    'inspectionteam',
    'inspection',
    'createdat',
    'updatedat',
    'appliedFields',
  ];
  dataId: string = '';
  showingData: HAVViolationModel = new HAVViolationModel();
  members: any[] = [];
  //#region

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private violationService: ViolationInspectionTeamService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }
  //#region  Life cycle hook
  ngOnInit(): void {
    this.checkPageType();
  }
  //#endregion

  //#region Data
  checkPageType() {
    if (this.dataId) this.isCreatePage = false;
    else this.isCreatePage = true;
    this.loadObjFields();
  }

  async loadObjFields() {
    this.objFields = await this._getObjFieldAsync(
      this.objClassCode,
      this.objClassSubCode
    );
    if (this.isCreatePage) {
      this.showingData = new HAVViolationModel();
      this.filterNotInputFields();
    } else {
      this.loadData(this.dataId);
    }
  }

  loadData(id: string) {
    this.violationService.readViolationInpectionTeam(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.members = this.showingData.participants;
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _getObjFieldAsync(
    objClassCode: string,
    objClassSubCode: string
  ): Promise<any> {
    return this.mainService
      .getListObjFields(objClassCode, objClassSubCode, '')
      .pipe(
        map((rs: ApiReturnModel) => {
          if (rs.code === 0) {
            return rs.data;
          } else {
            if (!this.authService.checkInvalidResponse(rs)) {
              this.toast.error(rs.message);
            }
            throw new Error(rs.message);
          }
        }),
        catchError((error) => {
          this.toast.error(error.message);
          return throwError(error);
        })
      )
      .toPromise();
  }

  filterNotInputFields() {
    this._returnDataViolation = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorViolation
    );
  }

  //#endregion

  //#region Event

  submit() {
    let data = AutoFormProcess.ProcessingDataToObject(
      this._returnDataViolation
    );

    data['participants'] = this.members?.length > 0 ? this.members : undefined;
    if (this.isCreatePage) {
      this.create(data);
    } else {
      this.update(this.dataId, data);
    }
  }

  create(data) {
    this.violationService.createvViolationInpectionTeam(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('global_create_success')
          );
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  update(id: string, data) {
    this.violationService.uơdatevViolationInpectionTeam(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('global_update_success')
          );
          this.back();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  openParticipantConfig() {
    this._addParticipants.open();
  }

  onFormChangeTarget($event) {
    this._returnDataTarget = $event;
  }

  onFormChangeViolation($event) {
    this._returnDataViolation = $event;
  }

  public back() {
    this.basicService.backToPreviousPage(
      `violation-management/inspectionteam-inspect`
    );
  }

  handleCreateTeamMember($event) {
    const member = $event;
    if (!member) return;
    this.members.push(member);
  }

  handleUpdateTeamMember($event) {
    const updateMember = $event;
    if (!updateMember) return;

    const index = this.members.findIndex(
      (member) => member.id === updateMember.id
    );
    this.members[index] = updateMember;
  }

  handleEditMember($event) {
    const editMember = $event;
    if (!editMember) return;
    this._addParticipants.open(editMember);
  }

  handleDeleteMember($event) {
    const deleteMember = $event;
    if (!deleteMember) return;

    this.members = this.members.filter(
      (member) => member.id !== deleteMember.id
    );
  }
  //#region
}
