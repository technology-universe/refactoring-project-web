import { Component, OnInit, ViewChild } from '@angular/core';
import { ObjClassEvent } from '../shared/models/criteria-config.model';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { MainService } from '@app/core/services/main/main.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import {
  GroupObjClassModel,
  ObjClassV2Model,
  ObjFieldV2Model,
} from '@app/shared/models/main.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { CreateComponent as CreateGroupObjClassComponent } from './group-obj-class-selection/create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CreateObjClassComponent } from './obj-class-selection/create/create.component';
import { PermissionService } from '../shared/services/permission.service';
import { FuncModuleModel } from '../shared/models/permission.model';

@Component({
  selector: 'app-obj-class-management',
  templateUrl: './obj-class-management.component.html',
  styleUrls: ['./obj-class-management.component.scss'],
})
export class ObjClassManagementComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateGroupObjClassComponent)
  createGroupObjClassModal: CreateGroupObjClassComponent;
  @ViewChild(CreateObjClassComponent)
  createObjClassModal: CreateObjClassComponent;
  @ViewChild('deleteGroupObjClassModal')
  deleteGroupObjClassModal: ConfirmModalComponent;
  @ViewChild('deleteObjClassModal') deleteObjClassModal: ConfirmModalComponent;

  //#endregion

  //#region Variable

  selectedGroupObjClass: GroupObjClassModel;
  selectedObjClass: ObjClassV2Model;
  listGroupObjClass: GroupObjClassModel[];
  listObjClass: ObjClassV2Model[];
  listObjField: ObjFieldV2Model[];
  listFuncModule: FuncModuleModel[];
  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  @ViewChild(ObjFieldConfigComponent)
  _objFieldConfigComponent: ObjFieldConfigComponent;

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _permissionService: PermissionService
  ) {}

  ngOnInit(): void {
    this.getListGroupObjClassV2();
    this.OC_getListFuncModule();
  }

  publishEventToObjFieldConfig(data: LayerListModel) {
    this._objFieldConfigComponent.onSubscribeSelectedLayer(data);
  }

  //#region Event

  //#region GroupObjClass

  handleSelectedGroupObjClass($event) {
    const data = $event as GroupObjClassModel;
    this.selectedGroupObjClass = data;

    if (!data.id) return;

    this.getListObjClassV2(data.id);
  }

  handleCreateGroupObjClass() {
    this.createGroupObjClassModal.open('create');
  }

  handleUpdateGroupObjClass($event) {
    const data = $event as GroupObjClassModel;

    if (!data.id) return;

    this.createGroupObjClassModal.open('update', data);
  }

  handleDeleteGroupObjClass($event) {
    const data = $event as string;
    if (!data) return;

    this.modalType = 'delete';
    this.title = 'obj-class-management-field_group_obj_class_delete_title';
    this.subTitle =
      'obj-class-management-field_group_obj_class_delete_subtitle';
    this.deleteGroupObjClassModal.open(data);
  }

  handleSubmitGroupObjClass($event) {
    const data = $event as GroupObjClassModel;

    this.createGroupObjClassModal.close();
    if (!data) return;

    if (!data.id) this.createGroupObjClassV2(data);
    if (data.id) this.updateGroupObjClassV2(data);
  }

  handleSubmitDeleteGroupObjClass($event) {
    const data = $event as string;

    this.deleteGroupObjClassModal.close();
    if (!data) return;

    this.deleteGroupObjClassV2(data);
  }

  //#endregion

  //#region ObjClass

  handleSelectedObjClass($event) {
    const data = $event as ObjClassV2Model;
    this.selectedObjClass = data;

    if (!data.code) return;
    
    this.getListObjFieldV2(data.code);
  }

  handleCreateObjClass() {
    this.createObjClassModal.open('create');
  }

  handleUpdateObjClass($event) {
    const data = $event as ObjClassV2Model;

    if (!data.id) return;

    this.createObjClassModal.open('update', data);
  }

  handleDeleteObjClass($event) {
    const data = $event as string;
    if (!data) return;

    this.modalType = 'delete';
    this.title = 'obj-class-management-field_obj_class_delete_title';
    this.subTitle =
      'obj-class-management-field_obj_class_delete_subtitle';
    this.deleteObjClassModal.open(data);
  }

  handleSubmitObjClass($event) {
    const data = $event as ObjClassV2Model;

    this.createObjClassModal.close();
    if (!data) return;

    if (!data.id) this.createObjClassV2(data);
    if (data.id) this.updateObjClassV2(data);
  }

  handleSubmitDeleteObjClass($event) {
    const data = $event as string;

    this.deleteObjClassModal.close();
    if (!data) return;

    this.deleteObjClassV2(data);
  }

  //#endregion

  //#endregion

  //#region Method

  //#endregion

  //#region Data

  //#region GroupObjClass

  getListGroupObjClassV2() {
    this._mainService.getListGroupObjClassV2().subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listGroupObjClass = result.data as GroupObjClassModel[];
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

  createGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.createGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.getListGroupObjClassV2();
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

  updateGroupObjClassV2(data: GroupObjClassModel) {
    this._mainService.updateGroupObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.getListGroupObjClassV2();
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

  deleteGroupObjClassV2(id: string) {
    this._mainService.deleteGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.getListGroupObjClassV2();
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

  //#region ObjClass

  getListObjClassV2(id: string) {
    this._mainService.getByIdGroupObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          const groupObjClass = result.data as GroupObjClassModel;
          this.listObjClass = groupObjClass.objClasses;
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

  createObjClassV2(data: ObjClassV2Model) {
    this._mainService.createObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedGroupObjClass?.id)
            this.getListObjClassV2(this.selectedGroupObjClass.id);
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

  updateObjClassV2(data: ObjClassV2Model) {
    this._mainService.updateObjClassV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedGroupObjClass?.id)
            this.getListObjClassV2(this.selectedGroupObjClass.id);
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

  deleteObjClassV2(id: string) {
    this._mainService.deleteObjClassV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedGroupObjClass?.id)
            this.getListObjClassV2(this.selectedGroupObjClass.id);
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

  //#region ObjField

  getListObjFieldV2(code: string) {
    this._mainService.getListObjFieldV2('seqNum', 'asc', code).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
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

  createObjFieldV2(data: ObjFieldV2Model) {
    this._mainService.createObjFieldV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this.getListObjFieldV2(this.selectedObjClass.code);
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

  updateObjFieldV2(data: ObjFieldV2Model) {
    this._mainService.updateObjFieldV2(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this.getListObjFieldV2(this.selectedObjClass.code);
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

  deleteObjFieldV2(id: string) {
    this._mainService.deleteObjFieldV2(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (this.selectedObjClass?.id)
            this.getListObjFieldV2(this.selectedObjClass.code);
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

  //#region FuncModule

  OC_getListFuncModule() {
    this._permissionService.OC_getListFuncModule().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listFuncModule = result.data;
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

  //#endregion
}
