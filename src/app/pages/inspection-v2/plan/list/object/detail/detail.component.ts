import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PlanService } from '../../../../shared/services/plan.service';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
  selector: 'object-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class ObjectDetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'InsSpecObject';
  subCode: string = '';
  objClassData: any = {
    code: '',
    subCode: '',
  };
  objFields: ObjectFieldModel[] = [];
  dataId: string = '';
  objectId: string = '';
  inspectionType: string = '';
  planCode: string = '';
  showingData: any;
  notShowingFields: string[] = [
    'Id',
    'CreatedAt',
    'UpdatedAt',
    'Status',
    'StatusUpdAt',
    'SpecializationTargets',
    'AdministrativeTargets',
    'ObjClass'
  ];

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _planService: PlanService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
      this.objectId = params.objectId;
      this.planCode = params.code;
    });
    this._activatedRoute.queryParams.subscribe((params) => {
      this.inspectionType = params.inspectionType;
      this.objClassData.code = params.objClassCode;
      this.objClassData.subCode = params.objClassSubCode;
      this.code =
        params.inspectionType === InspectionType.ADMINISTRATIVE
          ? 'InspAdmObject'
          : 'InsSpecObject';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData(this.objectId);
  }

  //#endregion

  //#region Data

  private _loadData(id: string) {
    let service;
    if (this.inspectionType === InspectionType.SPECIALIZATION) {
      service = this._planService.getDetailInspectionSpecializationObjectV2(id);
    } else if (this.inspectionType === InspectionType.ADMINISTRATIVE) {
      service = this._planService.getDetailInspectionAdministrativeObjectV2(id);
    }
    service?.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this._loadObjFields();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  private _loadObjFields() {
    this._mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleBack() {
    this._basicService.backToPreviousPage(
      `/inspection-v2/plan/list/${this.planCode}/object/${this.dataId}`
    );
  }

  //#endregion

  //#region Method

  //#endregion
}
