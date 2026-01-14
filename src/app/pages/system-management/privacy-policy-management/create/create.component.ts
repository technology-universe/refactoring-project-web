import { Component, OnInit, SecurityContext } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  private readonly _OBJECT_CLASS = 'PrivacyPolicy';
  readonly ROUTE = '/system-management/privacy-policy';

  //#endregion

  //#region Variable

  private _notShowingEditorFields: string[] =
    PopupConfig.notShowingTermsAndPrivacyPolicyEditorFields;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  dataId: string;
  showingData: any;
  _returnData: object = {};

  listObjField: ObjectFieldModel[];

  set content(value: string) {
    this._content = value
      ? this._domSanitizer.sanitize(SecurityContext.HTML, value)
      : value;
  }
  get content(): string {
    return this._content;
  }

  _content: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _basicService: BasicService,
    private _layerListService: LayerListService,
    private _privacyPolicyService: PrivacyPolicyService,
    private _domSanitizer: DomSanitizer
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadListObjField();
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleBack($event) {
    this._backToMain();
  }

  handleSubmit($event) {
    const requirementData = this.checkDataRequirement();
    if (requirementData.isValid) {
      const data = this.getFormData();
      if (!this.dataId) {
        this._create(data);
      } else {
        this._update(this.dataId, data);
      }
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this._toastrService,
        this._translateService
      );
    }
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields(this._OBJECT_CLASS, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
          this.listObjField = this.listObjField.filter(
            (objField) =>
              !this._notShowingEditorFields?.includes(
                objField?.code?.toLowerCase()
              )
          );
          if (this.dataId) this._getById();
          else this.filterNotInputFields();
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

  private _getById() {
    this._privacyPolicyService.getById(this.dataId).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.content = decodeURIComponent(this.showingData?.content ?? '');
          this.filterNotInputFields();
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

  private _create(data) {
    this._privacyPolicyService.create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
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

  private _update(id: string, data) {
    this._privacyPolicyService.update(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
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

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage(this.ROUTE);
  }

  filterNotInputFields() {
    const isCreatePage = !this.dataId;
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      isCreatePage,
      this.listObjField,
      this._notShowingEditorFields,
      true
    );
  }

  getFormData() {
    const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['content'] = encodeURIComponent(this.content ?? '');
    return data;
  }

  checkDataRequirement() {
    const result = AutoFormProcess.checkDataRequirement(this._returnData);
    return result;
  }

  //#endregion
}
