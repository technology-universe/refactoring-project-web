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
import { LegalService } from '@app/core/services/legal/legal.service';

@Component({
  selector: 'app-legislation-doc-01PCTN-data',
  templateUrl: './legislation-doc-01PCTN-data.component.html',
  styleUrls: ['./legislation-doc-01PCTN-data.component.scss'],
})
export class LegislationDoc01PCTNDataComponent implements OnInit {
  //#region Input, Output

  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  @Input() isCreatePage: boolean = false;
  @Input() docsCode;
  @Input() set doc01PCTNData(value) {
    this._doc01PCTNData = value;
  }
  get doc01PCTNData() {
    return this._doc01PCTNData?.filter((item) => !item.isDeleted);
  }

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _doc01PCTNData = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  criteriaObjFields: any[] = [];
  objFields: any[] = [];
  categories = [];
  page: number = 1;
  pageSize: number = 10;
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';
  selectedCategory;
  criteriaElements = [];

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _layerListService: LayerListService,
    private _legalService: LegalService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
    this._getCriteriaObjField();
    this._getListLegislationCategories();
  }

  //#endregion

  //#region Event

  handleOpenUpdateModal($event, data) {
    const { criteriaElement, docItem } = data;
    if (!criteriaElement) return;
    // const docItem = this.getCriteriaElementWithDocData(data);
    this.actionModal.open(
      this.objFields,
      docItem,
      docItem ? 'update' : 'create',
      criteriaElement,
      this.docsCode
    );
  }

  handleSelectCategory($event) {
    const { id, data } = $event;

    if (!data.code) {
      this._getListLegislationCriteriaElement();
      return;
    }

    this.criteriaElements = data?.elements;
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

    const legislationDoc01PCTNData = this._doc01PCTNData.find(
      (item) => item.id === id
    );
    if (legislationDoc01PCTNData) legislationDoc01PCTNData['isDeleted'] = true;
  }

  handleActionSuccess($event) {
    const data = $event;
    if (!data) return;

    if (data.isCreated) {
      this._doc01PCTNData.push(data);
    } else {
      const index = this._doc01PCTNData.findIndex(
        (item) => item.id === data.id
      );
      if (index > -1) this._doc01PCTNData[index] = data;
    }
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields('LegislationDoc01PCTNData', '')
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

  private _getCriteriaObjField() {
    this._layerListService
      .getLayerFields('LegislationCriteriaElement', '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.criteriaObjFields = result.data;
            this._getListLegislationCriteriaElement();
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

  private _getListLegislationCategories() {
    this._legalService
      .getListLegislationCategories('name', 'asc', '', {
        status: 'ACTIVE',
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.categories = result.data;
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

  private _getListLegislationCriteriaElement() {
    this._legalService
      .getListLegislationCriteriaElement('name', 'asc', '', {
        statusCode: 'ACTIVE',
      })
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.criteriaElements = result.data;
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
    const objFields = [...this.criteriaObjFields, ...this.objFields];
    return Basic.filterObjFields(objFields, ObjectFieldShowType.List);
  }

  getListCriteriaElementWithDocData() {
    return this.criteriaElements.map((criteriaElement) => {
      const docItem = this.doc01PCTNData.find(
        (docItem) => docItem.criteriaElement?.id === criteriaElement.id
      );
      return { criteriaElement, docItem };
    });
  }

  getCriteriaElementWithDocData(criteriaElement) {
    const docItem = this.doc01PCTNData.find(
      (docItem) => docItem.criteriaElement?.id === criteriaElement.id
    );
    return docItem;
  }

  mergeCriteriaElementWithDocData(criteriaElement, docItem) {
    return { ...criteriaElement, ...docItem };
  }

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  customTrackBy(index, item) {
    return JSON.stringify(item.docItem);
  }

  //#endregion
}
