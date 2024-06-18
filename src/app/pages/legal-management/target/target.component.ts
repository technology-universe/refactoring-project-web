import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

import { Router, ActivatedRoute } from '@angular/router';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LegalService } from '@app/core/services/legal/legal.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TargetCreateComponent } from './target-create/target-create.component';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { CategoryCreateComponent } from './category-create/category-create.component';

@Component({
  selector: 'app-target',
  templateUrl: './target.component.html',
  styleUrls: ['./target.component.scss'],
})
export class TargetComponent implements OnInit {
  //#region Input, Output

  @ViewChild(TargetCreateComponent)
  targetCreateComponent: TargetCreateComponent;
  @ViewChild(CategoryCreateComponent)
  parentTargetCreateComponent: CategoryCreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal: ConfirmModalComponent;

  @Input() itemTemplate: TemplateRef<any>;
  @Input() currBaseStepCode: string;
  @Input() prevBaseStepCode: string;
  @Input() currentTab: string = 'unassigned';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  objFields: any[] = [];
  criteriaObjFields: any[] = [];
  selectedCategory;
  categories = [];
  data: any[] = [];
  total: number = 0;
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'code';
  title: string = 'global_delete_title';
  subTitle: string = 'global_delete_subtitle';
  modalType: string = 'delete';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _legalService: LegalService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getListLegislationCategories();
    this._getObjField();
    this._getCriteriaObjField();
  }

  //#endregion

  //#region Event

  handleOpenEditModal($event, item) {
    const id = item.id;
    if (!id) return;
    this.targetCreateComponent.open(this.criteriaObjFields, id, 'update');
  }

  handleOpenCreateModal($event) {
    this.targetCreateComponent.open(this.criteriaObjFields, null, 'create');
  }

  handleSelectCategory($event) {
    const { id, data } = $event;
    this.selectedCategory = data;

    if (!data.code) {
      this._getListLegislationCriteriaElement();
      return;
    }

    this.data = data?.elements;
    this.total = data?.elements?.length;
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
    this._deleteLegislationCriteriaElement(id);
  }

  handleSubmitTarget($event) {
    const { id, data } = $event;
    if (!data) return;

    if (!id) {
      this._createLegislationCriteriaElement(data);
    } else {
      this._updateLegislationCriteriaElement(id, data);
    }
  }

  handleSubmitCategory($event) {
    const { id, data } = $event;
    if (!data) return;
    this._createLegislationCategories(data);
  }

  handleOpenCreateCategoryModal($event) {
    this.parentTargetCreateComponent.open(this.objFields, null, 'create');
  }

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields('LegislationCategories', '')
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
      .getListLegislationCategories(this.sortBy, this.sort, '')
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.categories = result.data;

            const selectedCategoryId = this.selectedCategory?.id;
            if (!selectedCategoryId) {
              this._getListLegislationCriteriaElement();
              return;
            }
            const selectedCategory = this.categories.find(
              (category) => category.id === selectedCategoryId
            );
            this.data = selectedCategory?.elements;
            this.total = selectedCategory?.elements?.length;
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
            this.data = result.data;
            this.total = this.data.length;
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

  private _createLegislationCategories(data) {
    this._legalService.createLegislationCategories(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListLegislationCategories();
          this.parentTargetCreateComponent.close();
          this.targetCreateComponent.refresh();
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

  private _createLegislationCriteriaElement(data) {
    this._legalService.createLegislationCriteriaElement(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListLegislationCategories();
          this.targetCreateComponent.close();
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

  private _updateLegislationCriteriaElement(id, data) {
    this._legalService.updateLegislationCriteriaElement(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListLegislationCategories();
          this.targetCreateComponent.close();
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

  private _deleteLegislationCriteriaElement(id) {
    this._legalService.deleteLegislationCriteriaElement(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._getListLegislationCategories();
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

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  filterObjFields() {
    return Basic.filterObjFields(
      this.criteriaObjFields,
      ObjectFieldShowType.List
    );
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
