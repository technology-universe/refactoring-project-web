import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import {
  LayerListModel,
  LayerFieldsModel,
} from '@shared/models/layerlist.model';
import { UpdateComponent } from './update/update.component';
import { AuthService } from '@app/core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { ConstraintConfigComponent } from './constraint-config/constraint-config.component';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;
  @ViewChild(UpdateComponent) _updateModal: UpdateComponent;
  @ViewChild(ConstraintConfigComponent)
  _constraintConfigModal: ConstraintConfigComponent;

  //#endregion

  //#region Constant

  readonly OBJECT_FIELD_SHOW_TYPE = ObjectFieldShowType;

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
  layerAttributes: LayerFieldsModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _layerListService: LayerListService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubscribeSelectedLayer(layer: LayerListModel) {
    this.selectedLayer = layer;
    this.page = 1;
    this.searchKey = '';
    this._searchbox.refresh();
    this._getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
  }

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this.page = 1;
    this._getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.searchKey
    );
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

  handleCheckAll(checkBox: HTMLInputElement, showType: ObjectFieldShowType) {
    const value = Number(checkBox.checked);

    const data = {
      listId: this.layerAttributes
        .filter((layer) => layer?.componentUI && layer?.[showType] !== value)
        .map((layer) => layer.id),
      [showType]: value.toString(),
    };
    this._update(
      data,
      () => {
        this.layerAttributes
          .filter((layer) => layer?.componentUI)
          .forEach((attr) => (attr[showType] = value));
      },
      () => {
        checkBox.checked = !checkBox.checked;
      }
    );
  }

  handleCheck(
    checkBox: HTMLInputElement,
    item: LayerFieldsModel,
    showType: ObjectFieldShowType
  ) {
    const value = Number(checkBox.checked);

    const data = {
      listId: [item.id],
      [showType]: value.toString(),
    };
    this._update(
      data,
      () => {
        item[showType] = value;
      },
      () => {
        checkBox.checked = !checkBox.checked;
      }
    );
  }

  //#endregion

  //#region Data

  private _getList(layerCode: string, layerSubCode: string, searchKey: string) {
    this._layerListService
      .getLayerFieldsWithSearch(layerCode, layerSubCode, searchKey)
      .subscribe(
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

  private _update(data, successCallBack: Function, errorCallBack: Function) {
    this._layerListService.updateShowTypeObjField(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_edit_success')
          );
          if (successCallBack) successCallBack();
        } else {
          if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
            if (errorCallBack) errorCallBack();
          }
        }
      },
      (error) => {
        this._toastrService.error(error.message);
        if (errorCallBack) errorCallBack();
      }
    );
  }

  //#endregion

  //#region Method

  isCheckedAll(showType: ObjectFieldShowType) {
    return this.layerAttributes.every((attr) => attr?.[showType]);
  }

  isChecked(item: LayerFieldsModel, showType: ObjectFieldShowType) {
    return item?.componentUI && item?.[showType];
  }

  isLDG() {
    return this._basicService.isActiveForLDG();
  }

  isDisable(item: LayerFieldsModel) {
    return !item?.componentUI;
  }

  //#endregion
}
