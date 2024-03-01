import { Component, Input, OnInit, ViewChildren } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjClassModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { FormType } from '@app/shared/enums/form-type.enum';
import { combineLatest } from 'rxjs';
import { TableTypeSectionComponent } from './table-type-section/table-type-section.component';
import { FormTypeSectionComponent } from './form-type-section/form-type-section.component';

@Component({
  selector: 'app-form-report-dynamic',
  templateUrl: './form-report-dynamic.component.html',
  styleUrls: ['./form-report-dynamic.component.scss'],
})
export class FormReportDynamicComponent implements OnInit {
  //#region Input, Output

  @ViewChildren(FormTypeSectionComponent)
  formTypeSectionComponents: FormTypeSectionComponent[];
  @ViewChildren(TableTypeSectionComponent)
  tableTypeSectionComponents: TableTypeSectionComponent[];

  @Input() isView: boolean = true;
  @Input() disabled: boolean = true;
  @Input() businessCode: string = '';
  @Input() reportFormTemplateId: string = '';
  @Input() reportFormTemplateCode: string = '';
  @Input() set objClassCode(value: string) {
    this._objClassCode = value;
    const objClassCodes = value?.split(';');
    const loadObjClassApis = objClassCodes?.map((objClassCode) =>
      this._loadObjClass(objClassCode)
    );
    if (!loadObjClassApis?.length) return;

    combineLatest(loadObjClassApis).subscribe(
      (responses) => {
        this.objClasses = responses
          .filter((response) => {
            const result = response as ApiReturnModel;
            if (result.code == 0) {
              return result.data?.[0] as ObjClassModel;
            }
            return false;
          })
          .map((response) => {
            const result = response as ApiReturnModel;
            return result.data?.[0] as ObjClassModel;
          });
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }
  get objClassCode() {
    return this._objClassCode;
  }

  //#endregion

  //#region Constant

  readonly FORM_TYPE = FormType;

  //#endregion

  //#region Variable

  private _objClassCode: string;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  objClasses: ObjClassModel[];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _layerListService: LayerListService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  private _loadObjClass(objClassCode) {
    return this._layerListService.getObjClassByCodeAndSubCode(objClassCode, '');
  }

  //#endregion

  //#region Method

  getData() {
    const formData = this.formTypeSectionComponents?.map(
      (formTypeSectionComponent) => formTypeSectionComponent.getData()
    );
    const tableData = this.tableTypeSectionComponents?.map(
      (tableTypeSectionComponent) => tableTypeSectionComponent.getData()
    );
    return [...formData, ...tableData];
  }

  back() {
    this._basicService.backToPreviousPage(`report-form/management`);
  }

  //#endregion
}
