import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@core/services/auth/auth.service';
import { BusinessEntityService } from '@app/pages/category/shared/services/business-entity.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { StatusType } from '@app/shared/enums/status.type.enum';
import { LayerGroupModel } from '@app/shared/models/layerlist.model';
import { ShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import { DrawType } from '@app/core/map/enums/drawType';
import { Router } from '@angular/router';
import { ActionType } from '@app/shared/enums/action-type.enum';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'create-base-ent',
  templateUrl: './create-base-ent.component.html',
  styleUrls: ['./create-base-ent.component.scss'],
  providers: [ConfirmationService],
})
export class CreateBaseEntComponent implements OnInit {
  //#region Binding

  @Input() set config(value: any) {
    if (value) this.open(value.data, value.type, value.enterpriseId);
  }

  @Output() onActionSuccess = new EventEmitter<object>();
  @Output() onSubmitDelete = new EventEmitter<object>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  //#endregion

  //#region Variables

  formGroup: FormGroup = this._fb.group({
    code: ['', Validators.required],
    name: ['', Validators.required],
    address: ['', Validators.required],
    objClasses: [[], Validators.required],
    isDefaultBranch: [false],
  });

  isCreateModal: boolean = false;
  updateDataId: string = '';
  enterpriseId: string = '';
  showingData: any;

  objectClasses: any[] = [];
  sourceObjClasses: any[] = [];
  targetObjClasses: any[] = [];

  coordinate: any;
  addingFeatureDrawType: DrawType;
  addingFeatureData: object;
  addingFeatureDistWard: any;
  editedLongitude: string = '';
  editedLatitude: string = '';
  isEditCoordinate = false;

  //#endregion

  //#region Constructor

  constructor(
    private _fb: FormBuilder,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _router: Router,
    private _dynamicByAreaService: DynamicByAreaService,
    private _businessEntityService: BusinessEntityService,
    private _confirmationService: ConfirmationService
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadDataByGroup();
  }

  //#endregion

  //#region Events

  handleSubmit() {
    if (this.formGroup.invalid) return;

    const formValue = this.formGroup.value;

    const payload = {
      ...formValue,
      objClasses: formValue.objClasses.map((objClass) => ({ id: objClass })),
      businessEntityId: this.enterpriseId,
    };

    if (this.isEditCoordinate) {
      const coordinate =
        this.addingFeatureDrawType === DrawType.Point
          ? [parseFloat(this.editedLongitude), parseFloat(this.editedLatitude)]
          : this.addingFeatureData;
      payload['VN2000Shape'] = {
        type: this.addingFeatureDrawType,
        coordinates: coordinate,
      };
    }

    if (this.isCreateModal) {
      this._create(payload);
    } else {
      this._update(this.updateDataId, payload);
    }
  }

  handleGetCoordinate(shap: ShapeModel) {
    this.isEditCoordinate = true;
    this.editedLongitude = shap.coord[0];
    this.editedLatitude = shap.coord[1];
    this.addingFeatureDistWard = shap.distWard;
    this.addingFeatureData = shap.coord;
    this.addingFeatureDrawType = shap.type as DrawType;
  }

  handleGoToMapPage($event: any) {
    const layer = $event?.items?.[0];
    const id = this.getTargetObjectId(layer.value);
    console.log($event);
    console.log(layer);
    console.log(layer.value);
    console.log(id);

    if (id) {
      this._router.navigate(['data-management', 'maps'], {
        queryParams: {
          id: id,
          layerCode: layer.code,
        },
      });
    } else {
      const shape = this.showingData.vN2000Shape;
      if (!shape) {
        this._toastrService.error('Chi nhánh không có toạ độ!');
        return;
      }
      this._router.navigate(['data-management', 'maps'], {
        state: {
          layerCode: layer.code,
          shape: this.showingData.vN2000Shape,
          data: {
            ...this.showingData,
            baseEntId: this.showingData.id,
            id: undefined,
          },
        },
      });
    }
  }

  handleSetObjClassesToForm() {
    this.formGroup.controls['objClasses'].setValue(
      this.targetObjClasses.map((objClass) => objClass.id)
    );
  }

  handleOpenDeleteConfirmDialog(event: Event) {
    this._confirmationService.confirm({
      target: event.target,
      message: this._translateService.instant('business-baseent-delete-title'),
      acceptLabel: this._translateService.instant('global_submit'),
      rejectLabel: this._translateService.instant('global_cancel'),
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.onSubmitDelete.emit({
          id: this.updateDataId,
        });
      },
    });
  }

  //#endregion

  //#region Remote

  private _loadDataByGroup() {
    const sortBy = 'seqNum';
    const sortOrder = 'asc';
    const code = '';
    const subCode = '';
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getListObjectClassByGroup(
        sortBy,
        sortOrder,
        code,
        subCode,
        FuncModuleCode.FMITDA,
        modelType
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as LayerGroupModel[];

            this.objectClasses = [].concat.apply(
              [],
              data
                ?.filter(
                  (layerGroup) =>
                    layerGroup.show === undefined ||
                    layerGroup.show === StatusType.Show
                )
                ?.map((group) => group.children)
            );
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

  private _create(data: any) {
    this._businessEntityService.createBaseEnt(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(
            this._translateService.instant('global_create_success')
          );
          this.onActionSuccess.emit();
        } else if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      },
      (error) => this._toastrService.error(error.message)
    );
  }

  private _update(id: string, data: any) {
    this._businessEntityService.updateBaseEnt(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this._toastrService.success(
            this._translateService.instant('global_update_success')
          );
          this.onActionSuccess.emit();
        } else if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      },
      (error) => this._toastrService.error(error.message)
    );
  }

  //#endregion

  //#region Operators

  open(
    data: any,
    type: ActionType.Create | ActionType.Update,
    enterpriseId: string
  ) {
    this.isEditCoordinate = false;
    this.showingData = data;
    this.isCreateModal = type === ActionType.Create;
    this.enterpriseId = enterpriseId;
    this.coordinate = data?.vN2000Shape?.coordinates;

    const objClasses = this.showingData?.objClasses;
    this.updateDataId = this.showingData?.id;
    this.formGroup = this._fb.group({
      code: [this.showingData?.code ?? '', Validators.required],
      name: [this.showingData?.name ?? '', Validators.required],
      address: [this.showingData?.address ?? '', Validators.required],
      objClasses: [
        objClasses?.map((objClass) => objClass.id) ?? [],
        Validators.required,
      ],
      isDefaultBranch: [this.showingData?.isDefaultBranch ?? false],
    });
    this.sourceObjClasses = !objClasses?.length
      ? this.objectClasses
      : this.objectClasses?.filter(
          (objClass) => !objClasses?.some((item) => item.id === objClass.id)
        );
    this.targetObjClasses = !objClasses?.length
      ? []
      : this.objectClasses?.filter((objClass) =>
          objClasses?.some((item) => item.id === objClass.id)
        );
  }

  getTargetObjectId(layerId: string) {
    const objClass = this.showingData?.objClasses?.find(
      (objClass) => objClass.id === layerId
    );
    return objClass?.targetObjectId;
  }

  //#endregion
}
