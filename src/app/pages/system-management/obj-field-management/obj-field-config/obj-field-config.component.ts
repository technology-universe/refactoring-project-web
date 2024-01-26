import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import {
  LayerListModel,
  LayerFieldsModel,
} from '@shared/models/layerlist.model';
import { UpdateComponent } from './update/update.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ConstraintConfigComponent } from './constraint-config/constraint-config.component';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { ActionType } from '@app/shared/enums/action-type.enum';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild(CreateComponent) _createModal: CreateComponent;
  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;
  @ViewChild('handleStatus3Modal') handleStatus3Modal: ConfirmModalComponent;
  @ViewChild(ConstraintConfigComponent)
  _constraintConfigModal: ConstraintConfigComponent;

  @Output() onCreate_Table_Field = new EventEmitter();

  //#endregion

  //#region Constant

  readonly ACTION_TYPE = ActionType;
  readonly TABLE_STATUS = TableStatus;

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //url
  sort: string = 'desc';
  sortBy: string = 'createdAt';
  searchKey: string = '';
  //pagination
  pageSize: number = 10;
  page: number = 1;

  selectedLayer: LayerListModel;
  selectedLayerStatusCode: TableStatus = TableStatus.NotCreated;
  layerAttributes: LayerFieldsModel[] = [];
  //delete Modal
  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _layerListService: LayerListService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this.page = 1;
    this._getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  handleModal(model: any, type: ActionType) {
    switch (type) {
      case ActionType.Create:
        this.title = 'obj-class-management_table-create_confirm_title';
        this.subTitle = 'obj-class-management_table-create_confirm_content';
        break;

      case ActionType.Update:
        switch (this.selectedLayerStatusCode) {
          case TableStatus.AddingColumn:
            this.title = 'obj-class-management_table-update_confirm_title';
            this.subTitle =
              'obj-class-management_table-create_waiting-add_title';
            break;
          case TableStatus.DeletingColumn:
            this.title =
              'obj-class-management_table-create_waiting-delete_title';
            this.subTitle =
              'obj-class-management_table-create_waiting-delete_content';
            break;
        }
        break;

      case ActionType.Delete:
        this.title = 'obj-class-management-field_obj_field_delete_title';
        this.subTitle = 'obj-class-management-field_obj_class_delete_subtitle';
        break;
    }

    const data = {
      model: model,
      type: type,
    };
    this.modalType = type;
    this.confirmModal.open(data);
  }

  handleStandardizeTable($event) {
    if (!this.selectedLayer.code) return;

    const data = {
      mode: 1,
      objClasses: [
        {
          code: this.selectedLayer.code,
        },
      ],
    };

    this._standardizeTable(data);
  }

  handleCreateObjFieldModal() {
    this._createModal.open(
      this.selectedLayer.code,
      this.layerAttributes.length
    );
  }

  handleSubmitChangeTable($event) {
    const data = $event.model as LayerFieldsModel;
    const type = $event.type as ActionType;
    if (!data) return;

    this.confirmModal.close();
    switch (type) {
      case ActionType.Create:
        // tạo mới bảng dữ liệu
        if (this.selectedLayerStatusCode == TableStatus.DeletingColumn) {
          // đang chờ cập nhật xóa thuộc tính
          this.handleStatus3Modal.open(data);
        } else {
          this._createTableObj(data.code, type);
        }
        break;

      case ActionType.Update:
        this._createTableObj(data.code, type);
        break;

      case ActionType.Delete:
        // xóa thuộc tính
        this._deleteObjFile(data.id, data.objClassCode);
        break;

      default:
        break;
    }
  }

  handleSubmitCreateTable($event) {
    this.handleStatus3Modal.close();
    this.confirmModal.close();
    this._createTableObj($event.code, ActionType.Create);
  }

  handleOpenUpdateFieldName(objField: LayerFieldsModel) {
    this._updateModal.open(objField);
  }

  handleOpenConstraintConfigModal(objField: LayerFieldsModel) {
    this._constraintConfigModal.open(this.selectedLayer, objField);
  }

  handleUpdateSuccess() {
    this._getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  //#endregion

  //#region Data

  private _getList(layerCode: string, layerSubCode: string, searchKey: string) {
    const api = !this.isDynamicObjClass()
      ? this._layerListService.getLayerFieldsWithSearch(
          layerCode,
          layerSubCode,
          searchKey
        )
      : this._layerListService.getLayerFieldsWithSearchV2(
          layerCode,
          layerSubCode,
          searchKey
        );
    api.subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.layerAttributes = result.data as LayerFieldsModel[];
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

  private _createTableObj(objClassCode: string, actionType: ActionType) {
    let data = {
      objClassCode: objClassCode,
    };
    this._layerListService.createTableObj(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          const msg =
            actionType === ActionType.Create
              ? 'obj-class-management_table-create_success'
              : 'obj-class-management_table-update_success';
          this._toastrService.success(this._translateService.instant(msg));
          this.onUpdateSuccess('CreateTable');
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

  private _deleteObjFile(id: string, objClassCode: string) {
    this._layerListService.deleteLayerFieldV2(id, objClassCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'obj-class-management-field_obj_field_delete_success_title'
            )
          );
          this.onUpdateSuccess(ActionType.Delete);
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

  private _standardizeTable(data: any) {
    this._layerListService.standardizeTable(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant(
              'obj-class-management_table-standardize_success'
            )
          );
          this._getList(
            this.selectedLayer.code,
            this.selectedLayer.subCode,
            this.searchKey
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

  //#region Method

  public onSubscribeSelectedLayer(layer: LayerListModel) {
    if (layer.code != 'null') {
      this.selectedLayer = layer;
      this.selectedLayerStatusCode = this.selectedLayer.tableStatus
        ? (this.selectedLayer.tableStatus.code as TableStatus)
        : TableStatus.NotCreated;
      this.page = 1;
      this.searchKey = '';
      this._searchbox.refresh();
      this._getList(
        this.selectedLayer.code,
        this.selectedLayer.subCode,
        this.searchKey
      );
    } else {
      this.layerAttributes = [];
      this.selectedLayerStatusCode = TableStatus.NotCreated;
    }
  }

  onUpdateSuccess(handlechange: string) {
    this.onCreate_Table_Field.emit();
  }

  isDynamicObjClass() {
    return this.selectedLayer?.type === ModelType.Dynamic;
  }

  //#endregion
}
