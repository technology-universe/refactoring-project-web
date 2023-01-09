import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { GroupObjClassModel } from '@app/shared/models/main.model';
import { Basic } from '@app/core/lib/basic';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Variable

  isCreatePage: boolean = true;

  private _activeUrl: string;

  groupObjClassId: string;
  actionFormGroup: FormGroup;
  get id() {
    return this.actionFormGroup.get('id');
  }
  get code() {
    return this.actionFormGroup.get('code');
  }
  get name() {
    return this.actionFormGroup.get('name');
  }
  get nameEn() {
    return this.actionFormGroup.get('nameEn');
  }
  get seq() {
    return this.actionFormGroup.get('seq');
  }

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _mainService: MainService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.groupObjClassId = params.id;
    });

    this._routerService.events.subscribe((val) => {
      if (val instanceof NavigationEnd) {
        this._activeUrl = val.url;
        if (this._activeUrl.includes('/create')) {
          this.isCreatePage = true;
          this.code.enable();
        } else {
          this.isCreatePage = false;
          this.code.disable();
        }
      }
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this.actionFormGroup = new FormGroup({
      id: new FormControl(),
      code: new FormControl({ value: '', disabled: true }, [
        Validators.required,
      ]),
      name: new FormControl('', [Validators.required, Validator.TextValidator]),
      nameEn: new FormControl('', [Validator.TextValidator]),
      seq: new FormControl('', [
        Validators.required,
        Validators.max(999),
        Validators.min(1),
      ]),
    });

    this._checkUrl();
    if (!this.isCreatePage && this.groupObjClassId)
      this._getByIdGroupObjClassV2(this.groupObjClassId);
  }

  //#endregion

  //#region Event

  handleBack() {
    this._backToMain();
  }

  handleSubmit() {
    const data = {
      id: this.id?.value,
      code: this.code?.value,
      name: Basic.trimAndRemoveDoubleSpace(this.name?.value),
      nameEn: Basic.trimAndRemoveDoubleSpace(this.nameEn?.value),
      seq: parseFloat(this.seq?.value),
    } as GroupObjClassModel;

    if (this.isCreatePage) {
      this._createGroupObjClassV2(data);
    } else {
      this._updateGroupObjClassV2(data);
    }
  }

  //#endregion

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage(
      'system-management/group-obj-class-management'
    );
  }

  private _checkUrl() {
    this._activeUrl = this._routerService.url;
    if (this._activeUrl.includes('/create')) this.isCreatePage = true;
    else this.isCreatePage = false;
  }

  private _setFormData(data: GroupObjClassModel) {
    this.actionFormGroup.reset();
    if (!data) return;

    this.actionFormGroup.setValue({
      id: data.id ? data.id : '',
      code: data.code ? data.code : '',
      name: data.name ? data.name : '',
      nameEn: data.nameEn ? data.nameEn : '',
      seq: data.seq ? data.seq : null,
    });
  }

  //#endregion

  //#region Data

  private _getByIdGroupObjClassV2(id: string) {
    this._mainService.getByIdGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const groupObjClass = result.data as GroupObjClassModel;
          this._setFormData(groupObjClass);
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

  private _createGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.createGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._backToMain();
          this._toastrService.success(result.message);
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

  private _updateGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.updateGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._backToMain();
          this._toastrService.success(result.message);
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
