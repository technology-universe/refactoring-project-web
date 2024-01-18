import { Component, OnInit } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { DynamicService } from '@app/core/services/dynamic/dynamic.service';
import { AutoFormProcessDynamic } from '@app/core/lib/auto-form-process-dynamic';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';
  readonly ROUTE_DYNAMIC_FORM = this.ROUTE_EXTEND_ROOT + '/dynamic-form';

  //#endregion

  //#region Variable

  dynamicParentObjClassCode: string;
  dynamicObjClassCode: string;
  dynamicObjClass: LayerListModel = new LayerListModel();
  dynamicObjFields: ObjFieldDynModel[] = [];

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _dynamicService: DynamicService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dynamicParentObjClassCode = params.parentCode;
      this.dynamicObjClassCode = params.code;
      this.dataId = params.id;
      this.isCreatePage = !this.dataId;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest(
      [
        this._loadObjClass(),
        this._loadObjFields(),
        !this.isCreatePage ? this._loadData() : null,
      ].filter(Boolean)
    ).subscribe(
      (rs) => {
        if (!this.isCreatePage) {
          this._basicService.convertViewDataToEditData(
            this.showingData,
            this.dynamicObjFields
          );
        }
        this.filterNotInputFields();
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmitData() {
    const requirementData = AutoFormProcessDynamic.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      const data = AutoFormProcessDynamic.ProcessingDataToObjectDynamic(
        this._returnData
      );

      if (this.dynamicObjClass) {
        data[this.dynamicObjClass.code + 'Id'] = this.dynamicObjClass.id;
        data[this.dynamicObjClass.code + 'Code'] = this.dynamicObjClass.code;
      }

      if (this.isCreatePage) this._create(data);
      else this._update(this.dataId, data);
    } else {
      const fields = requirementData.invalidFields.join(', ');
      this._toastrService.error(
        this._translateService
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }

  handleBack($event) {
    this.back();
  }

  //#endregion

  //#region Data

  private _loadObjClass() {
    return this._dynamicByAreaService
      .getListObjectClass(
        'code',
        'asc',
        this.dynamicParentObjClassCode ?? this.dynamicObjClassCode,
        '',
        '',
        ModelType.Static
      )
      .pipe(
        tap((rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjClass = result.data[0] as LayerListModel;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadObjFields() {
    return this._dynamicService
      .getListObjectField('seqNum', 'asc', this.dynamicObjClassCode, '', '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.dynamicObjFields = result.data;
            // this.dynamicObjFields = this.dynamicObjFields.filter(
            //   (objField) =>
            //     objField?.[
            //       this.isCreatePage
            //         ? ObjectFieldShowType.Create
            //         : ObjectFieldShowType.Update
            //     ]
            // );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    return this._dynamicService
      .getObjectById(this.dataId, this.dynamicObjClassCode, '', '')
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
          }
        })
      );
  }

  private _create(data) {
    this._dynamicService
      .createObject(this.dynamicObjClassCode, '', '', data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_create_success')
            );
            this.back();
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
    this._dynamicService
      .updateObject(id, this.dynamicObjClassCode, '', '', data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this._translateService.instant('global_update_success')
            );
            this.back();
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

  back() {
    const urls = [
      this.ROUTE_DYNAMIC_FORM,
      this.dynamicParentObjClassCode,
      this.dynamicObjClassCode,
    ];
    this._basicService.backToPreviousPage(
      urls?.filter((item) => item !== undefined && item !== null)?.join('/')
    );
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcessDynamic.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.dynamicObjFields,
      []
    );
  }

  //#endregion
}
