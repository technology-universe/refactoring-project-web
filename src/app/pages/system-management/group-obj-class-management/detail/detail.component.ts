import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { GroupObjClassModel } from '@app/shared/models/main.model';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;

  //#endregion

  //#region Variable

  groupObjClass: GroupObjClassModel;
  groupObjClassId: string;

  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _toastrService: ToastrService,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _mainService: MainService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.groupObjClassId = params.id;
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._getByIdGroupObjClassV2(this.groupObjClassId);
  }

  //#endregion

  //#region Event

  handleOpenDeleteConfirmPopup() {
    this.title = 'obj-class-management-field_group_obj_class_delete_title';
    this.subTitle =
      'obj-class-management-field_group_obj_class_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(this.groupObjClassId);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;

    this._deleteGroupObjClassV2(id);
  }

  handleGoToEditPage() {
    this._routerService.navigate(
      ['system-management/group-obj-class-management/update', this.groupObjClassId],
      { queryParams: {} }
    );
  }

  handleBack() {
    this._backToMain();
  }

  //#endregion

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage('system-management/group-obj-class-management');
  }

  //#endregion

  //#region Data

  private _getByIdGroupObjClassV2(id: string) {
    this._mainService.getByIdGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.groupObjClass = result.data as GroupObjClassModel;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _deleteGroupObjClassV2(id: string) {
    this._deleteModal.close();
    this._mainService.deleteGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._backToMain();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion
}
