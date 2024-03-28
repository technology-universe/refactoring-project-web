import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { MainService } from '@core/services/main/main.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PlanService } from '../../../shared/services/plan.service';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { InspectionType } from '@app/shared/enums/inspection-type.enum';

@Component({
  selector: 'list-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class ListDetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  code: string = 'InspectionV2';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  dataId: string = '';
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
      this.planCode = params.code;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData(this.dataId);
  }

  //#endregion

  //#region Data

  private _loadData(id: string) {
    this._planService.getDetailInspectionV2(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          if (
            this.showingData?.inspectionType?.code ===
            InspectionType.ADMINISTRATIVE
          ) {
            this.notShowingFields.push('Fields');
          }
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
      `inspection-v2/plan/list/${this.planCode}`
    );
  }

  //#endregion

  //#region Method

  //#endregion
}
