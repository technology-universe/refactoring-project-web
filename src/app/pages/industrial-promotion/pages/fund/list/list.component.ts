import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjectFieldModel, ObjFieldDynModel } from '@app/shared/models/main.model';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { ExtendedDataService } from '@app/pages/industrial-promotion/shared/services/extended-data.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { CreateComponent } from '../create/create.component';
import { DetailComponent } from '../detail/detail.component';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit {
  //#region Input, Output
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild(CreateComponent) actionModal: CreateComponent;
  @ViewChild(DetailComponent) detailModal: DetailComponent;

  @Input() objClassCode: string;
  @Input() selectedYear: any;

  @Output() onActionSuccess = new EventEmitter<object>();

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';

  //#endregion

  //#region Variable

  objClass: LayerListModel = new LayerListModel();
  objFields: ObjFieldDynModel[] = [];
  listObjFields: ObjectFieldModel[] = [];

  // listBaseEnt: BaseEntModel[] = [];
  // selectedBaseEnt: BaseEntModel;
  showingData: any[] = [];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  page: number = 1;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  dataId: string = '';

  title: string;
  subTitle: string;
  modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _extendedDataService: ExtendedDataService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    const apis = [this._loadObjFields(), this._loadData()];
    // if (this.objClassCode === 'IPM_AgriIndClusCollabFund')
    //   apis.unshift(this._loadBaseEnt());
    this.executeMultipleApi(apis);
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this.executeMultipleApi([this._loadData()]);
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.executeMultipleApi([this._loadData()]);
  }

  handleOpenCreateModal() {
    this.actionModal.open(this.objFields, null, 'create', this.objClassCode);
  }

  handleOpenDetailModal($event, data) {
    if (!data) return;
    this.detailModal.open(this.objFields, data);
  }

  handleOpenEditModal($event, data) {
    if (!data) return;
    this.actionModal.open(this.objFields, data, 'update', this.objClassCode);
  }

  handleOpenDeleteModal(id: string) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    const id = $event;
    if (!id) return;
    this._submitDelete(id);
  }

  handleActionSuccess($event) {
    this.executeMultipleApi([this._loadData()]);
    this.onActionSuccess.emit();
  }

  handleChangeIndustrialCluster($event) {
    this.executeMultipleApi([this._loadData()]);
  }
  hasChildren(): boolean {
    return this.listObjFields.some(field => field.children.length > 0);
  }

  //#endregion

  //#region Data

  private _loadObjFields() {
    if (!this.objClassCode) return;
    return this._extendedDataService
      .getListObjFieldsOfCode(this.objClassCode)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this.listObjFields = result.data?.filter(
              (objField) => objField?.[ObjectFieldShowType.List]
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    if (!this.objClassCode) return;
    return this._extendedDataService
      .getListPagingByQueryParams(
        this.objClassCode,
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey,
        {
          year: this.selectedYear.name,
          // indClusterCode: this.selectedBaseEnt?.code,
        }
      )
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.showingData = data.content;
            this.totalData = data.totalElements;
          }
        })
      );
  }

  private _submitDelete(id: string) {
    if (!this.objClassCode || !id) return;
    this._extendedDataService.deleteData(this.objClassCode, id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteModal.close();
          this.executeMultipleApi([this._loadData()]);
          this.onActionSuccess.emit();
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

  // private _loadBaseEnt() {
  //   return this._extendedDataService
  //     .getListByQueryParams('BaseEnt', '', {
  //       sortBy: 'name',
  //       objClassCode: 'IndustrialCluster',
  //     })
  //     .pipe(
  //       tap((rs) => {
  //         const result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           this.listBaseEnt = result.data;
  //           this.selectedBaseEnt = this.listBaseEnt?.[0];
  //         }
  //       })
  //     );
  // }

  //#endregion

  //#region Method

  executeMultipleApi(apis) {
    combineLatest(apis).subscribe(
      (rs) => {
        this._basicService.convertViewDataToEditData(
          this.showingData,
          this.objFields
        );
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  refreshData(selectedYear?: any) {
    this.selectedYear = selectedYear;
    this.executeMultipleApi([this._loadData()]);
  }
  checkObjClassCode(objClassCode: string): boolean {
    const validCodes = [
      'IPM_AgriIndProductFund',
      'IPM_AgriIndClusCollabFund',
      'IPM_AgriIndDevHRFund',
      'IPM_AgriIndSupportConsultFund',
    ];
  
    return validCodes.includes(objClassCode);
  }
  //#endregion
}
