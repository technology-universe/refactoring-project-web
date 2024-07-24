import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { saveAs } from 'file-saver';
import { ReceivingCitizensService } from '@app/core/services/receiving-citizens/receiving-citizens.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-form-management',
  templateUrl: './form-management.component.html',
  styleUrls: ['./form-management.component.scss'],
})
export class FormManagementComponent implements OnInit {
  //#region Input, Output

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
  objClassCode: string = 'ReceivingCitizens02XLDDoc';
  objClassSubCode: string = '';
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
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _receivingCitizensService: ReceivingCitizensService,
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
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
    this.changeUrl();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
    this.changeUrl();
  }

  handleExport($event, item) {
    const { id, code } = item;
    if (!id || !code) return;
    this._export('02XLD', code);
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

    this._delete(id);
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
            this._loadData();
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

  private _loadData() {
    this._receivingCitizensService
      .getListPagingReceivingCitizens02XLDDoc(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data;
            this.changeUrl();
            if (data.content) this.data = data.content;
            this.total = data.totalElements;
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

  private _delete(id: string) {
    this._receivingCitizensService
      .deleteReceivingCitizens02XLDDoc(id)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(result.message);
            this._loadData();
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

  private _export(docType: string, docCode: string) {
    this._receivingCitizensService
      .reportReceivingCitizens02XLD(docCode)
      .subscribe(
        (rs) => {
          const name = `${docType}_${docCode}_${new Date()
            .toISOString()
            .slice(0, 10)}`;
          saveAs(rs, name);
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

  refresh() {
    this._loadData();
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
