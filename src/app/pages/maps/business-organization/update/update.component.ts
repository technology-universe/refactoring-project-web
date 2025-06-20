import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { FieldsService } from '@core/services/fields/fields.service';
import { BusinessEntityService } from '@app/core/services/main/business-entity.service';
import { ActivatedRoute } from '@angular/router';
import { Inplace } from 'primeng/inplace';
import { EconomicSectorService } from '@app/pages/category/shared/services/economic-sector.service';
import { DrawType } from '@app/core/map/enums/drawType';

@Component({
  selector: 'enterprise-update',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss'],
})
export class UpdateComponent implements OnInit {
  //#region Binding

  @ViewChildren(Inplace) listInplace: QueryList<Inplace>;

  @Output() onSetDrawType = new EventEmitter<DrawType>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  //#endregion

  //#region Variables

  formGroup = this.fb.group({
    name: ['', Validators.required],
    businessCode: [''],
    objectTypeCode: [undefined, Validators.required],
    statusCode: [undefined],
    note: [''],
    economicSectors: [[]],
  });

  isCreateModal: boolean = true;
  isUpdating: boolean = false;
  updateDataId: string = '';
  showingData: any;

  objectTypeList: any[] = [];
  statusList: any[] = [];
  economicSectors: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private fb: FormBuilder,
    private toast: ToastrService,
    private translate: TranslateService,
    private authService: AuthService,
    private fieldsService: FieldsService,
    private businessEntityService: BusinessEntityService,
    private economicSectorService: EconomicSectorService,
    private activatedRoute: ActivatedRoute,
    public cdr: ChangeDetectorRef
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.updateDataId = params.id;
      this._loadEnterpriseById();
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadStatusList();
    this._loadObjectTypeList();
    this._loadEconomicSectors();
  }

  //#endregion

  //#region Events

  handleSubmit() {
    if (this.formGroup.invalid) return;

    const formValue = this.formGroup.value;
    const payload = {
      name: formValue.name,
      businessCode: formValue.businessCode,
      objectType: { code: formValue.objectTypeCode },
      status: { code: formValue.statusCode },
      note: formValue.note,
      economicSectors: formValue.economicSectors.map((economicSector) => ({
        id: economicSector,
      })),
    };

    this._update(this.updateDataId, payload);
  }

  handleCloseInplace(fieldInplace: Inplace) {
    this.setFormValue();
    fieldInplace.deactivate();
    this.cdr.detectChanges();
  }

  handleActiveInplace(fieldInplace: Inplace) {
    this.setFormValue();
    this.listInplace
      .filter((inplace) => inplace !== fieldInplace)
      .forEach((inplace) => inplace.deactivate());
  }

  handleSaveField(fieldInplace: Inplace, formControlName: string) {
    const control = this.formGroup.controls?.[formControlName];
    if (!control) return;

    const isInvalid =
      control.invalid &&
      (control.dirty || control.touched) &&
      control.errors?.required;
    if (isInvalid) return;

    fieldInplace.deactivate();
    this.cdr.detectChanges();

    this.handleSubmit();
  }

  //#endregion

  //#region Remote

  private _loadEnterpriseById() {
    this.businessEntityService.getById(this.updateDataId).subscribe(
      (data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.showingData = result.data;
          this.setFormValue();
          this.onSetDrawType.emit(
            this.showingData.objectType.code === '1'
              ? DrawType.Polygon
              : DrawType.Point
          );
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

  private _loadStatusList() {
    this.fieldsService.getStatusOfReportTemplate('BaseClass').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.statusList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _loadObjectTypeList() {
    this.fieldsService.getStatusOfReportTemplate('ObjectType').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.objectTypeList = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _loadEconomicSectors() {
    this.economicSectorService.get_list('name', 'asc', '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.economicSectors = result.data;
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message)
    );
  }

  private _update(id: string, data: any) {
    this.isUpdating = true;
    this.businessEntityService.updateBusinessEntity(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.toast.success(this.translate.instant('global_update_success'));
          this.showingData = result.data;
          this.setFormValue();
        } else if (!this.authService.checkInvalidResponse(result)) {
          this.toast.error(result.message);
        }
      },
      (error) => this.toast.error(error.message),
      () => {
        this.isUpdating = false;
      }
    );
  }

  //#endregion

  //#region Operators

  getName(list: any[], value: string) {
    const noValueMessage = this.translate.instant('global_no-infor');
    if (!value) return noValueMessage;

    const result = list?.find((item) => item.code === value)?.name;
    return result ?? noValueMessage;
  }

  getListName(list: any[], value: string[]) {
    const noValueMessage = this.translate.instant('global_no-infor');
    if (!value?.length) return noValueMessage;

    const result = list
      ?.filter((item) => value.includes(item.id))
      ?.map((item) => item.name);
    return result.length ?? 0;
  }

  setFormValue() {
    this.formGroup.patchValue({
      name: this.showingData.name,
      businessCode: this.showingData.businessCode,
      objectTypeCode: this.showingData.objectType?.code,
      statusCode: this.showingData.status?.code,
      note: this.showingData.note,
      economicSectors: this.showingData.economicSectors.map(
        (economicSector) => economicSector.id
      ),
    });
  }

  getStyle(item?: any) {
    const styleUIJson = item?.styleUI ?? this.showingData?.status?.styleUI;
    if (!styleUIJson) return;

    const styleUI = JSON.parse(styleUIJson);
    const style = {
      // color: styleUI.textColor,
      // backgroundColor: styleUI.backgroundColor,
      color: styleUI.backgroundColor,
    };
    return style;
  }

  //#endregion
}
