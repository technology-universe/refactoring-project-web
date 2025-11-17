import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from '@app/pages/major-handling/shared/services/document.service';
import { BaseEntModel } from '@app/shared/models/main.model';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ApproveStatusEnum } from '@app/shared/enums/approve-status.enum';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';

@Component({
  selector: 'detail-modal',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Binding

  @ViewChild(ConfirmModalComponent)
  confirmModalComponent: ConfirmModalComponent;

  @Output() onSubmit = new EventEmitter<any>();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  private _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  display: boolean = false;
  viewOnly: boolean = true;

  baseEnt: BaseEntModel;
  baseEntFields: any[] = [];

  objClassData: any;
  objClassFields: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _documentService: DocumentService,
    private _dynamicByAreaService: DynamicByAreaService
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleApprove() {
    this.confirmModalComponent.open(this.baseEnt, ApproveStatusEnum.Approved);
  }

  handleReject() {
    this.confirmModalComponent.open(this.baseEnt, ApproveStatusEnum.Rejected);
  }

  handleSubmit($event) {
    this.onSubmit.emit($event);
    this.close();
  }

  //#endregion

  //#region Remote

  private _loadObjClassData(id: string, objClassCode: string) {
    const modelType = ModelType.Static;

    this._dynamicByAreaService
      .getObjectById(id, objClassCode, '', this._FUNC_MODULE_CODE, modelType)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this.objClassData = result.data as ApiReturnModel;
            this.display = true;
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

  private _loadObjClassFields(objClassCode) {
    this._documentService.getLayerFields(objClassCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objClassFields = result.data.filter(
            (item) => item?.[ObjectFieldShowType.View]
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

  //#endregion

  //#region Operators

  open(baseEnt: BaseEntModel, baseEntFields: any[], viewOnly: boolean = true) {
    this.viewOnly = viewOnly;
    this.baseEnt = baseEnt;
    this.baseEntFields = baseEntFields;
    const objClass = baseEnt?.objClasses?.[0];
    if (!objClass) {
      this._toastrService.error('Doanh nghiệp không có thông tin lớp dữ liệu!');
      return;
    }

    const id = objClass?.['targetObjectId'] || '';
    const objClassCode = objClass?.code || '';
    if (!id || !objClassCode) {
      this._toastrService.error('Lớp dữ liệu của doanh nghiệp không hợp lệ!');
      return;
    }

    this._loadObjClassFields(objClassCode);
    this._loadObjClassData(id, objClassCode);
  }

  close() {
    this.display = false;
    this.baseEnt = null;
    this.baseEntFields = [];
    this.objClassData = null;
    this.objClassFields = [];
  }

  //#endregion
}
