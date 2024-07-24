import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { CreateComponent } from './create/create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ReceivingCitizensService } from '@app/core/services/receiving-citizens/receiving-citizens.service';

@Component({
  selector: 'app-legislation-corruption-cases',
  templateUrl: './legislation-corruption-cases.component.html',
  styleUrls: ['./legislation-corruption-cases.component.scss'],
})
export class ReceivingCitizens02XLDDataComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  @Input() docCode: string;
  @Input() isCreatePage: boolean = false;
  @Input() set receivingCitizens02XLDData(value) {
    this._receivingCitizens02XLDData = value;
  }
  get receivingCitizens02XLDData() {
    return this._receivingCitizens02XLDData?.filter((item) => !item.isDeleted);
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _receivingCitizens02XLDData = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  objFields: any[] = [];
  objClassCode: string = 'ReceivingCitizens02XLDData';
  objClassSubCode: string = '';
  page: number = 1;
  pageSize: number = 10;
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _receivingCitizensService: ReceivingCitizensService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleOpenCreateModal($event) {
    this.actionModal.open(this.objFields, null, 'create');
  }

  handleOpenUpdateModal($event, data) {
    if (!data) return;
    this.actionModal.open(this.objFields, data, 'update');
  }

  handleOpenDeleteModal($event, item) {
    const id = item?.id;
    if (!id) return;
    const data = {
      type: 'delete',
      id: id,
    };
    this.deleteModal.open(data);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const id = $event.id;
    if (!id) return;

    this._deleteReceivingCitizens02XLDData(id);

    const receivingCitizens02XLDData = this._receivingCitizens02XLDData.find(
      (item) => item.id === id
    );
    if (receivingCitizens02XLDData)
      receivingCitizens02XLDData['isDeleted'] = true;
  }

  handleActionSuccess($event) {
    const data = $event;
    if (!data) return;

    if (data.isCreated) {
      this._receivingCitizens02XLDData.push(data);
      return;
    }

    const index = this._receivingCitizens02XLDData.findIndex(
      (item) => item.id === data.id
    );
    if (index > -1) this._receivingCitizens02XLDData[index] = data;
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

  private _deleteReceivingCitizens02XLDData(id: string) {
    return this._receivingCitizensService
      .deleteReceivingCitizens02XLDData(id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(result.message);
            this.deleteModal.close();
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

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
