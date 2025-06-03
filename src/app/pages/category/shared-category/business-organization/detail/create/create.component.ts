import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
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

@Component({
  selector: 'base-ent-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateBaseEntComponent implements OnInit {
  //#region Binding

  @ViewChild('actionLinkTableMngModal') modal: any;

  @Input() centerPage: boolean;
  @Input() size: string;

  @Input() bbox: any;
  @Input() provinceId: string;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  //#endregion

  //#region Variables

  modalReference: NgbModalRef;
  closeResult: string;

  formGroup: FormGroup;

  isCreateModal: boolean = false;
  updateDataId: string = '';
  enterpriseId: string = '';
  showingData: any;

  layerGroupData: any[] = [];
  objectClassList: any[] = [];

  coordinate: any;
  addingFeatureData: object;
  addingFeatureDistWard: any;
  editedLongitude: string = '';
  editedLatitude: string = '';
  isEditCoordinate = false;

  //#endregion

  //#region Constructor

  constructor(
    private fb: FormBuilder,
    private _modalService: NgbModal,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _authService: AuthService,
    private _router: Router,
    private _dynamicByAreaService: DynamicByAreaService,
    private _businessEntityService: BusinessEntityService
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    if (!this.centerPage) this.centerPage = false;
    if (!this.size) this.size = 'lg';

    this.initForm();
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
      const coordinate = [
        parseFloat(this.editedLongitude),
        parseFloat(this.editedLatitude),
      ];
      payload['VN2000Shape'] = {
        type: DrawType.Point,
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
  }

  handleGoToMapPage($event: Event, layer) {
    $event.preventDefault();
    $event.stopPropagation();
    const id = this.getTargetObjectId(layer.value);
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
    this.close();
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

            this.layerGroupData = data
              ?.filter(
                (layerGroup) =>
                  layerGroup.show === undefined ||
                  layerGroup.show === StatusType.Show
              )
              ?.map((layer) => ({
                label: layer.layerName,
                value: layer.id,
                items: layer.childrend
                  ?.filter(
                    (layer) =>
                      layer?.status?.code === StatusType.Show ||
                      layer?.statusCode === StatusType.Show
                  )
                  ?.map((child) => ({
                    label: child.name,
                    value: child.id,
                    code: child.code,
                    iconUrl: child.iconUrl,
                  })),
              }));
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
          this.close();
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
          this.close();
        } else if (!this._authService.checkInvalidResponse(result)) {
          this._toastrService.error(result.message);
        }
      },
      (error) => this._toastrService.error(error.message)
    );
  }

  //#endregion

  //#region Operators

  open(actionData: any, actionType: string, enterpriseId: string) {
    this.isEditCoordinate = false;
    this.showingData = actionData;
    this.isCreateModal = actionType === 'create';
    this.enterpriseId = enterpriseId;
    this.coordinate = actionData?.vN2000Shape?.coordinates;

    this.initForm(); // reset form trước mỗi lần mở

    if (!this.isCreateModal && this.showingData) {
      this.updateDataId = this.showingData.id;
      this.formGroup.patchValue({
        code: this.showingData.code,
        name: this.showingData.name,
        address: this.showingData.address,
        objClasses: this.showingData.objClasses.map((objClass) => objClass.id),
        isDefaultBranch: this.showingData.isDefaultBranch,
      });
    }

    this.openModal();
  }

  openModal() {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
      size: this.size,
    });

    this.modalReference.result.then(
      (result) => (this.closeResult = `Closed with: ${result}`),
      (reason) =>
        (this.closeResult = `Dismissed ${this.getDismissReason(reason)}`)
    );
  }

  close() {
    this.modalReference.close();
  }

  initForm() {
    this.formGroup = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      address: ['', Validators.required],
      objClasses: ['', Validators.required],
      isDefaultBranch: [false],
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) return 'by pressing ESC';
    if (reason === ModalDismissReasons.BACKDROP_CLICK)
      return 'by clicking on a backdrop';
    return `with: ${reason}`;
  }

  getTargetObjectId(layerId: string) {
    const objClass = this.showingData?.objClasses?.find(
      (objClass) => objClass.id === layerId
    );
    return objClass?.targetObjectId;
  }

  //#endregion
}
