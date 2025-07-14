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
import { BasicService } from '@app/core/services/basic/basic.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { environment } from '@env/environment';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { ParamService } from '@app/core/services/system/param.service';
import { ParamModel } from '@app/shared/models/param.model';
import { MapService } from '@app/core/map/services/map.service';
import { EnterpriseMapComponent } from '../map/map.component';
import { ActionType } from '@app/shared/enums/action-type.enum';
import { CreateBaseEntComponent } from '../create-base-ent/create-base-ent.component';
import { ShapeModel } from '@app/pages/major-handling/shared/models/document.model';
import { DrawType } from '@app/core/map/enums/drawType';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Binding

  @ViewChild(EnterpriseMapComponent) map: EnterpriseMapComponent;
  @ViewChild(CreateBaseEntComponent)
  createBaseEntComponent: CreateBaseEntComponent;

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
  listBaseEntSelected: BaseEntModel[] = [];
  listBaseEntShape: ShapeModel[] = [];

  //pagination
  page: number = 1;
  pageSize: number = 10;
  numOfPage: any;
  searchKey: string = '';
  sortBy: string = 'code';
  sortOrder: string = 'asc';
  isSearch: boolean = false;

  bbox: any;
  provinceId: string;
  display: boolean = false;
  isCreate: boolean = false;
  drawType: DrawType;

  sidebarProperties: {
    data?: any;
    type: ActionType.Create | ActionType.Update;
    enterpriseId: string;
  };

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
    // this._getParamByCondition();
    this._loadData();
    const baseEntId =
      this.routerService.getCurrentNavigation()?.extras?.state?.baseEntId;
    if (baseEntId) this._loadBaseEnt(baseEntId);
  }

  //#endregion

  //#region Events

  handleOpenCreateModal() {
    this.sidebarProperties = {
      type: ActionType.Create,
      enterpriseId: this.enterpriseId,
    };
    this.display = true;
    this.isCreate = true;
    this.listBaseEntSelected = [];
  }

  handleOpenUpdateModal(id: string, baseEnt: any) {
    this.sidebarProperties = {
      data: baseEnt,
      type: ActionType.Update,
      enterpriseId: this.enterpriseId,
    };
    this.display = true;
  }

  handleSearch($event) {
    this.page = 1;
    this.isSearch = true;
    this.display = false;
    this.listBaseEntSelected = [];
    this.searchKey = $event['search_string'];
    this._loadData();
  }

  handleChangePage($event) {
    this.page = ($event.first as number) + 1;
    this._loadData();
  }

  handleSubmitDelete($event) {
    const id = $event.id;
    if (!id) return;

    this._submitDelete(id);
  }

  handleSubmitSuccess($event) {
    this._loadData();
    this.sidebarProperties = undefined;
    this.display = false;
    this.isCreate = false;
  }

  handleHideSidebar() {
    this.sidebarProperties = undefined;
    this.listBaseEntSelected = [];
    this.isCreate = false;
  }

  handleMapClicked($event: ShapeModel) {
    this.createBaseEntComponent?.handleGetCoordinate($event);
  }

  handleMapSelect(id: string) {
    const baseEnt = this.listBaseEnt.find((baseEnt) => baseEnt.id === id);
    if (!baseEnt) return;
    this.sidebarProperties = {
      data: baseEnt,
      type: ActionType.Update,
      enterpriseId: this.enterpriseId,
    };
    this.display = true;
    this.listBaseEntSelected = [baseEnt];
  }

  //#endregion

  //#region Remote

  private _loadData() {
    this.service
      .getBaseEntByIdBusinessEntityListPaging(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey,
        this.enterpriseId
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listBaseEnt = result.data.content;
            this.numOfPage = result.data.totalElements;
            this.listBaseEntShape = this.listBaseEnt.map((baseEnt) => ({
              ...baseEnt?.['vN2000Shape'],
              id: baseEnt.id,
            }));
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

  private _loadBaseEnt(id: string) {
    this.service.getBaseEnt(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.sidebarProperties = {
            data: result.data,
            type: ActionType.Update,
            enterpriseId: this.enterpriseId,
          };
          this.display = true;
          const baseEnt = this.listBaseEnt?.find(
            (baseEnt) => baseEnt.id === id
          );
          if (baseEnt) this.listBaseEntSelected = [baseEnt];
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
          this._loadData();
          this.display = false;
          this.listBaseEntSelected = [];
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

  // private _getParamByCondition() {
  //   const domainId = CacheAll.getCookie(CacheConst.DOMAIN_ID);
  //   this._paramService
  //     .getByCondition({
  //       code: 'THAMSO_RANHGIOI',
  //       catParameterCode: 'THAMSO_RANHGIOI',
  //       domainId: domainId,
  //     })
  //     .subscribe((res: ApiReturnModel) => {
  //       if (res.code !== 0) return;
  //       const data = res.data as ParamModel;
  //       const value = JSON.parse(data.value);
  //       this.bbox = value.bbox;
  //       this.provinceId = value.provinceId;
  //       if (!this.bbox || !this.provinceId) {
  //         return;
  //       }
  //       const center =
  //         decodeURIComponent(value.center)?.split(',')?.length > 1
  //           ? decodeURIComponent(value.center)
  //               .split(',')
  //               .splice(0, 2)
  //               .map(Number)
  //           : [106.7, 11.15];
  //       const wkt = value.wkt ? decodeURIComponent(value.wkt) : undefined;
  //       this._mapService.setWKT(wkt, center);
  //     });
  // }

  //#endregion

  //#region Operators

  isAdmin() {
    return this.userPermService.isAdmin();
  }

  onActionSuccess() {
    this._loadData();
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
    this.routerService.navigate(['data-management/business-organization'], {
      queryParams: {
        page: this.page,
        sort: this.sortOrder,
        sortBy: this.sortBy,
        searchKey: this.searchKey,
      },
    });
    // this._location.back();
  }

  //#endregion
}
