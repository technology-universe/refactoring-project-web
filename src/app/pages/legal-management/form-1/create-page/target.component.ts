import { Component, Input, OnInit } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AutoFormRegex } from '@app/core/lib/auto-form-regex';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LegalService } from '@app/core/services/legal/legal.service';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-target',
  templateUrl: './target.component.html',
  styleUrls: ['./target.component.scss'],
})
export class TargetComponent implements OnInit {
  //#region Input, Output

  @Input() centerPage: boolean;
  @Input() size: string = ModalSize.LG;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isCreateModal: boolean = true;
  dataId: string;
  docsCode: string;
  showingData: any;
  _returnData: object = {};
  objFields: any[] = [];
  objClassCode: string = 'LegislationDoc01PCTN';
  objClassSubCode: string = '';
  doc01PCTNData = [];

  //#endregion

  //#region Constructor

  constructor(
    private _basicService: BasicService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _legalService: LegalService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.params.subscribe((data) => {
      this.docsCode = data.code;
      this.dataId = data.id;
      this.isCreateModal = !this.dataId;
      this._getObjField();
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }

  handleSubmit($event) {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.isCreateModal) {
        const createDoc01PCTNData = this.doc01PCTNData
          .filter((item) => item.isCreated)
          .map((item) => {
            delete item.isCreated;
            return item;
          });
        data['doc01PCTNData'] = createDoc01PCTNData;
        this._create(data);
      } else {
        this._update(this.dataId, data);
      }
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleFormChange($event) {
    this._returnData = $event;
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            if (this.dataId) this._getLegislationDoc01PCTN(this.dataId);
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

  private _getLegislationDoc01PCTN(id) {
    this._legalService.getLegislationDoc01PCTN(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const data = result.data;
          this.showingData = data;
          this._getListLegislationDoc01PCTNData(data.code);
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

  private _getListLegislationDoc01PCTNData(docsCode: string) {
    this._legalService
      .getListLegislationDoc01PCTNData('name', 'asc', '', {
        docsCode: docsCode,
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.doc01PCTNData = result.data;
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
    this._legalService.createLegislationDoc01PCTN(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this.back();
          // const createApis = this.doc01PCTNData
          //   .filter((item) => item.isCreated)
          //   .map((item) => {
          //     if (!item.isCreated) return;
          //     item.doc = {
          //       code: result.data?.code,
          //     };
          //     delete item.isCreated;
          //     return this._createLegislationDoc01PCTNData(item);
          //   });
          // forkJoin(createApis).subscribe(
          //   (responses: ApiReturnModel[]) => {
          //     const error = responses.find((response) => response.code !== 0);
          //     if (!error) {
          //       this._toastrService.success(
          //         this._translateService.instant('global_create_success')
          //       );
          //     } else {
          //       this._toastrService.error(
          //         this._translateService.instant(error.message)
          //       );
          //     }
          //     this.back();
          //   },
          //   (error) => {
          //     this._toastrService.error(error.message);
          //   }
          // );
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
    this._legalService.updateLegislationDoc01PCTN(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this.back();
          // const updateApis = this.doc01PCTNData
          //   .filter((item) => item.isUpdated || item.isDeleted)
          //   .map((item) => {
          //     const id = item?.id;
          //     if (item.isUpdated) {
          //       delete item.isUpdated;
          //       return this._updateLegislationDoc01PCTNData(id, item);
          //     }
          //     if (item.isDeleted) {
          //       delete item.isDeleted;
          //       return this._deleteLegislationDoc01PCTNData(id);
          //     }
          //   });

          // forkJoin(updateApis).subscribe(
          //   (rs) => {
          //     this._toastrService.success(
          //       this._translateService.instant('global_update_success')
          //     );
          //     this.back();
          //   },
          //   (error) => {
          //     this._toastrService.error(error.message);
          //   }
          // );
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

  private _createLegislationDoc01PCTNData(data) {
    return this._legalService.createLegislationDoc01PCTNData(data);
  }

  // private _updateLegislationDoc01PCTNData(id: string, data) {
  //   return this._legalService.updateLegislationDoc01PCTNData(id, data);
  // }

  // private _deleteLegislationDoc01PCTNData(id: string) {
  //   return this._legalService.deleteLegislationDoc01PCTNData(id);
  // }

  //#endregion

  //#region Method

  back() {
    this._basicService.backToPreviousPage('form-1');
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.filterObjFields(),
      []
    );
  }

  checkFirstInputKey(key: string) {
    return AutoFormProcess.checkFirstInputKey(key, this._returnData);
  }

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  filterObjFields() {
    return Basic.filterObjFields(
      this.objFields,
      this.isCreateModal
        ? ObjectFieldShowType.Create
        : ObjectFieldShowType.Update
    );
  }

  isDisabled() {
    const requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    return !requirementData.isValid;
  }

  //#endregion
}
