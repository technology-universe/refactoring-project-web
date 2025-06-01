import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { BusinessEntityService } from '@app/pages/category/shared/services/business-entity.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BaseEntModel } from '@app/shared/models/main.model';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { environment } from '@env/environment';
import { CreateBaseEntComponent } from './create/create.component';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';
import { MapService } from '@app/core/map/services/map.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Binding

  @ViewChild(CreateBaseEntComponent) _actionModal: CreateBaseEntComponent;
  @ViewChild(ConfirmModalComponent) _deleteConfirmPopup: ConfirmModalComponent;

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  readonly SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  readonly ENVIRONMENT = environment;
  readonly OBJECT_CLASS_CODE = 'BusinessEntity';

  //#endregion

  //#region Variables

  enterpriseId: string;
  listBaseEnt: BaseEntModel[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  numOfPage: any;
  searchKey: string = '';
  sortBy: string = 'code';
  sortOrder: string = 'asc';
  isSearch: boolean = false;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

  bbox: any;
  provinceId: string;

  //#endregion

  //#region Constructor

  constructor(
    private authService: AuthService,
    private router: Router,
    private service: BusinessEntityService,
    private toast: ToastrService,
    private basicService: BasicService,
    private activatedRoute: ActivatedRoute,
    private routerService: Router,
    private translate: TranslateService,
    private userPermService: UserPermissionService,
    private _location: Location,
    private _paramService: ParamService,
    private _mapService: MapService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.enterpriseId = params.id;
    });

    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sortOrder ? data.sortOrder : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._getParamByCondition();
    this._loadData(this.page, this.sortBy, this.sortOrder, this.searchKey);
    const baseEntId =
      this.routerService.getCurrentNavigation()?.extras?.state?.baseEntId;
    if (baseEntId) this._loadBaseEnt(baseEntId);
  }

  //#endregion

  //#region Events

  handleOpenCreateModal() {
    this._actionModal.open(null, 'create', this.enterpriseId);
  }

  handleOpenUpdateModal(id: string, enterprise: any) {
    this._actionModal.open(enterprise, 'update', this.enterpriseId);
  }

  handleOpenDeleteConfirmPopup(id: string) {
    this.title = 'business-entity-delete-title';
    this.subTitle = 'business-entity-delete-content';
    this.modalType = 'delete';
    const data = {
      type: 'delete',
      id: id,
    };
    this._deleteConfirmPopup.open(data);
  }

  handleSearch($event) {
    this.page = 1;
    this.isSearch = true;
    this.searchKey = $event['search_string'];
    this._loadData(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  handleSubmitDelete($event) {
    this._deleteConfirmPopup.close();
    const id = $event.id;
    if (!id) return;

    this._submitDelete(id);
  }

  //#endregion

  //#region Remote

  private _loadData(
    page: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    this.service
      .getBaseEntByIdBusinessEntityListPaging(
        page,
        sortBy,
        sortOrder,
        searchKey,
        this.enterpriseId
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listBaseEnt = result.data.content;
            this.numOfPage = result.data.totalElements;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  private _loadBaseEnt(id: string) {
    this.service.getBaseEnt(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._actionModal.open(result.data, 'update', this.enterpriseId);
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _submitDelete(id: string) {
    this.service.deleteBaseEnt(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('global_delete_success'));
          this._loadData(
            this.page,
            this.sortBy,
            this.sortOrder,
            this.searchKey
          );
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _getParamByCondition() {
    const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
    this._paramService
      .getByCondition({
        code: 'THAMSO_RANHGIOI',
        catParameterCode: 'THAMSO_RANHGIOI',
        domainId: domainId,
      })
      .subscribe((res: ApiReturnModel) => {
        if (res.code !== 0) return;
        const data = res.data as ParamModel;
        const value = JSON.parse(data.value);
        this.bbox = value.bbox;
        this.provinceId = value.provinceId;
        if (!this.bbox || !this.provinceId) {
          return;
        }
        const center =
          decodeURIComponent(value.center)?.split(',')?.length > 1
            ? decodeURIComponent(value.center)
                .split(',')
                .splice(0, 2)
                .map(Number)
            : [106.7, 11.15];
        const wkt = value.wkt ? decodeURIComponent(value.wkt) : undefined;
        this._mapService.setWKT(wkt, center);
      });
  }

  //#endregion

  //#region Operators

  isAdmin() {
    return this.userPermService.isAdmin();
  }

  onActionSuccess() {
    this._loadData(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  changeUrl() {
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  parseStyle(
    jsonStr: string
  ): { textColor: string; backgroundColor: string } | null {
    try {
      return JSON.parse(jsonStr);
    } catch {
      return null;
    }
  }

  back() {
    // this.routerService.navigate(['category/shared/9'], { queryParams: {} });
    this._location.back();
  }

  //#endregion
}
