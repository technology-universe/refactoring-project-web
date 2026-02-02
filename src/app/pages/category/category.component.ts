import { Component, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CategoryMenuModel } from './shared/models/category.model';
import {
  PerfectScrollbarComponent,
  PerfectScrollbarConfigInterface,
} from 'ngx-perfect-scrollbar';
import { MainService } from '@app/core/services/main/main.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjClassV2Model } from '@app/shared/models/main.model';
import { Subscription } from 'rxjs';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { BasicService } from '@app/core/services/basic/basic.service';
import { CategoryDynamicService } from './shared/services/category-dynamic.service';
import { TableStatus } from '@app/shared/enums/table-status.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { Basic } from '@app/core/lib/basic';
import { ExportService } from '@app/core/services/export/export.service';
import { environment } from '@env/environment';

@Component({
  selector: 'app-category',
  templateUrl: './category.component.html',
  styleUrls: ['./category.component.scss'],
})
export class CategoryComponent implements OnInit {
  //#region Input, Output

  @ViewChild('perfectScroll') perfectScroll: PerfectScrollbarComponent;

  //#endregion

  //#region Constant

  // private readonly _PARENT_MENU = '/category-dynamic/';
  private readonly _PARENT_MENU = '/category/';

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  routerEventSubscription: Subscription;
  activeUrl: string = '';
  isSharedCategoryPage: boolean = true;

  //sharedCategory
  sharedCategoryMenu: CategoryMenuModel[] = [];
  isCollapseSharedCategory: boolean = false;

  //iatCategory
  iatCategoryMenu: CategoryMenuModel[] = [];
  isCollapseIatCategory: boolean = false;

  categoryTitle: string;
  categorySubTitle: string = '';

  // Dynamic
  get funcModuleCode(): string {
    const result = this.activeUrl.includes(this._PARENT_MENU + 'shared')
      ? FuncModuleCode.FMCCA
      : this.activeUrl.includes(this._PARENT_MENU + 'industry-and-trade')
        ? FuncModuleCode.FMITCA
        : '';
    return result;
  }
  get categoryPathName(): string {
    const result = this.activeUrl.includes(this._PARENT_MENU + 'shared')
      ? this._PARENT_MENU + 'shared/dyn'
      : this.activeUrl.includes(this._PARENT_MENU + 'industry-and-trade')
        ? this._PARENT_MENU + 'industry-and-trade/dyn'
        : '';
    return result;
  }
  dynamicMenu: CategoryMenuModel[] = [];
  // dynamicMenuOtherGroup: CategoryMenuModel[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _categoryService: CategoryDynamicService,
    private _mainService: MainService,
    private _authService: AuthService,
    private _basicService: BasicService,
    private _exportService: ExportService
  ) {
    this.routerEventSubscription = this._routerService.events.subscribe(
      (val) => {
        if (val instanceof NavigationEnd) {
          this.activeUrl = val.url;
          if (
            this.activeUrl.includes(this._PARENT_MENU + 'shared') ||
            this.activeUrl.includes(this._PARENT_MENU + 'dyn')
          )
            this.isSharedCategoryPage = true;
          else this.isSharedCategoryPage = false;

          this.breadcrumb();
        }
      }
    );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.checkUrl();
    this.initMenu();
    if (this._basicService.isActiveForVTU()) {
      this._loadListObjClass();
      // this._loadListObjClassByOtherGroup();
    }
    this.breadcrumb();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      const activeItem = document.querySelector('.abc .nav-link.active');
      this.perfectScroll.directiveRef.scrollToElement(
        activeItem as HTMLElement,
        0,
        500
      );
    }, 300);
  }

  ngOnDestroy() {
    this.routerEventSubscription.unsubscribe();
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  private _loadListObjClass() {
    // this._mainService
    //   .getListObjClassV2('', this.funcModuleCode, 'name', 'asc', '', '1')
    this._mainService
      .getListObjClass(
        this.funcModuleCode,
        'name',
        'asc',
        '',
        null,
        TableStatus.CreatedAndUpdated,
        ModelType.Dynamic
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            const listObjClass = result.data as ObjClassV2Model[];
            this.dynamicMenu = listObjClass.map((objClass) => {
              const result = {
                id: objClass.code,
                name: objClass.name,
                url: this.categoryPathName,
                category: '',
                iconUrl: objClass.iconUrl,
              } as any;

              return result;
            });
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.breadcrumb();
        }
      );
  }

  // private _loadListObjClassByOtherGroup() {
  //   if (!this._basicService.isActiveForDynamic()) return;

  //   this._mainService
  //     .getListObjClassV2ByOtherGroup(
  //       this.funcModuleCode,
  //       'name',
  //       'asc',
  //       '',
  //       '1,2,3'
  //     )
  //     .subscribe(
  //       (rs) => {
  //         const result = rs as ApiReturnModel;
  //         if (result.code == 0) {
  //           const listObjClassOtherGroup = result.data as ObjClassV2Model[];
  //           this.dynamicMenuOtherGroup = listObjClassOtherGroup.map(
  //             (objClass) => {
  //               const result = {
  //                 id: objClass.code,
  //                 name: objClass.name,
  //                 url: this.categoryPathName,
  //                 category: '',
  //               } as any;

  //               return result;
  //             }
  //           );
  //         } else {
  //           if (!this._authService.checkInvalidResponse(result))
  //             this._toastrService.error(result.message);
  //         }
  //       },
  //       (error) => {
  //         this._toastrService.error(error.message);
  //       },
  //       () => {
  //         this.breadcrumb();
  //       }
  //     );
  // }

  //#endregion

  //#region Method

  checkUrl() {
    this.activeUrl = this._routerService.url;
    if (
      this.activeUrl.includes(this._PARENT_MENU + 'shared') ||
      this.activeUrl.includes(this._PARENT_MENU + 'dyn')
    )
      this.isSharedCategoryPage = true;
    else this.isSharedCategoryPage = false;
  }

  initMenu() {
    let menu = this._categoryService.getMenu();
    for (let submenu of menu) {
      if (submenu.id === 'iat') this.iatCategoryMenu = submenu.data;
      else if (submenu.id === 'shared') this.sharedCategoryMenu = submenu.data;
    }
  }

  groupMenu() {
    // const result = [...this.dynamicMenu, ...this.dynamicMenuOtherGroup];
    const result = [...this.dynamicMenu];
    return result;
  }
  handleExportExcel($event) {
    if (this.isSharedCategoryPage) {
      this._exportExcel('CommonCats', environment.CAT_API_URL, '', '');
    } else {
      this._exportExcel('IndTradeCats', environment.CAT_API_URL, '', '');
    }
  }
  breadcrumb() {
    if (this.activeUrl.includes(this._PARENT_MENU + 'shared/dyn')) {
      const pathName = window.location.pathname;
      const objClassCode = pathName.substring(pathName.lastIndexOf('/') + 1);
      const activeMenu = this.dynamicMenu?.find(
        (item) => item?.id?.toString() === objClassCode
      );
      // ??
      // this.dynamicMenuOtherGroup?.find(
      //   (item) => item?.id?.toString() === objClassCode
      // );
      this.categoryTitle = activeMenu?.name ?? this.categoryTitle;
      return;
    }

    switch (this.activeUrl) {
      case this._PARENT_MENU + 'shared/1':
      case this._PARENT_MENU + 'shared/1/province':
      case this._PARENT_MENU + 'shared/1/district':
      case this._PARENT_MENU + 'shared/1/ward':
        this.categorySubTitle = '';
        this.categoryTitle = 'category-administrative-unit';
        break;
      case this._PARENT_MENU + 'shared/2':
        this.categoryTitle = 'category-ethnic_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/3':
        this.categoryTitle = 'category-religion_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/4':
        this.categoryTitle = 'category-gender_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/5':
        this.categoryTitle = 'category-nationality_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/6':
        this.categoryTitle = 'category-state-agency_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/7':
        this.categoryTitle = 'category-department_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/7/create':
        this.categoryTitle = 'category-department_category_title';
        this.categorySubTitle = 'category-department-create';
        this.activeUrl = this._PARENT_MENU + 'shared/7';
        break;
      case this._PARENT_MENU + 'shared/7/hide':
        this.categoryTitle = 'category-department_category_title';
        this.categorySubTitle = 'category-department-hide-title';
        this.activeUrl = this._PARENT_MENU + 'shared/7';
        break;
      case this._PARENT_MENU + 'shared/8':
        this.categoryTitle = 'category-position_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/8/create':
        this.categoryTitle = 'category-position_category_title';
        this.categorySubTitle = 'category-position-create';
        this.activeUrl = this._PARENT_MENU + 'shared/8';
        break;
      case this._PARENT_MENU + 'shared/8/hide':
        this.categoryTitle = 'category-position_category_title';
        this.categorySubTitle = 'category-position-hide-title';
        this.activeUrl = this._PARENT_MENU + 'shared/8';
        break;
      case this._PARENT_MENU + 'shared/9':
        this.categoryTitle = 'category-enterprise-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/10':
        this.categoryTitle = 'category-file-status_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/11':
      case this._PARENT_MENU + 'shared/11/formality':
      case this._PARENT_MENU + 'shared/11/sector':
      case this._PARENT_MENU + 'shared/11/level':
        this.categoryTitle = 'category-admstrproced_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/12':
        this.categoryTitle = 'category-document-type_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/13':
        this.categoryTitle = 'category-attached-file-type_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/14':
        this.categoryTitle = 'category-process-time_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/15':
        this.categoryTitle = 'category-career_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'shared/15/create':
        this.categoryTitle = 'category-career_title';
        this.categorySubTitle = 'category-career-create';
        this.activeUrl = this._PARENT_MENU + 'shared/15';
        break;
      case this._PARENT_MENU + 'industry-and-trade/21':
        this.categoryTitle = 'category-promulgate-agency-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/21/create':
        this.categoryTitle = 'category-promulgate-agency-title';
        this.categorySubTitle = 'category-promulgate-agency-create-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/21';
        break;
      case this._PARENT_MENU + 'industry-and-trade/22':
        this.categoryTitle = 'category-legal-document-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/22/create':
        this.categoryTitle = 'category-legal-document-title';
        this.categorySubTitle = 'category-legal-document-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/22';
        break;

      case this._PARENT_MENU + 'industry-and-trade/1':
        this.categoryTitle = 'category-economic-sector_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/1/create':
        this.categoryTitle = 'category-economic-sector_category_title';
        this.categorySubTitle = 'category-economic-sector-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/1';
        break;
      case this._PARENT_MENU + 'industry-and-trade/1/hide':
        this.categoryTitle = 'category-economic-sector_category_title';
        this.categorySubTitle = 'category-economic-sector-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/1';
        break;

      case this._PARENT_MENU + 'industry-and-trade/2':
        this.categoryTitle = 'category-product-sector_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/2/create':
        this.categoryTitle = 'category-product-sector_category_title';
        this.categorySubTitle = 'category-product-sector-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/2';
        break;
      case this._PARENT_MENU + 'industry-and-trade/2/hide':
        this.categoryTitle = 'category-product-sector_category_title';
        this.categorySubTitle = 'category-product-sector-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/2';
        break;

      case this._PARENT_MENU + 'industry-and-trade/3':
        this.categoryTitle = 'category-exim-good_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/3/create':
        this.categoryTitle = 'category-exim-good_category_title';
        this.categorySubTitle = 'category-exim-good-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/3';
        break;
      case this._PARENT_MENU + 'industry-and-trade/3/hide':
        this.categoryTitle = 'category-exim-good_category_title';
        this.categorySubTitle = 'category-exim-good-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/3';
        break;

      case this._PARENT_MENU + 'industry-and-trade/4':
        this.categoryTitle =
          'category-business-admstr-unit-type_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/4/create':
        this.categoryTitle =
          'category-business-admstr-unit-type_category_title';
        this.categorySubTitle = 'category-business-admstr-unit-type-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/4';
        break;
      case this._PARENT_MENU + 'industry-and-trade/4/hide':
        this.categoryTitle =
          'category-business-admstr-unit-type_category_title';
        this.categorySubTitle = 'category-business-admstr-unit-type-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/4';
        break;

      case this._PARENT_MENU + 'industry-and-trade/5':
        this.categoryTitle = 'category-ins-trade-sector_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/5/create':
        this.categoryTitle = 'category-ins-trade-sector_category_title';
        this.categorySubTitle = 'category-ins-trade-sector-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/5';
        break;
      case this._PARENT_MENU + 'industry-and-trade/5/hide':
        this.categoryTitle = 'category-ins-trade-sector_category_title';
        this.categorySubTitle = 'category-ins-trade-sector-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/5';
        break;

      case this._PARENT_MENU + 'industry-and-trade/6':
        this.categoryTitle = 'category-ins-trade-target_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/6/create':
        this.categoryTitle = 'category-ins-trade-target_category_title';
        this.categorySubTitle = 'category-ins-trade-target-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/6';
        break;
      case this._PARENT_MENU + 'industry-and-trade/6/hide':
        this.categoryTitle = 'category-ins-trade-target_category_title';
        this.categorySubTitle = 'category-ins-trade-target-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/6';
        break;

      case this._PARENT_MENU + 'industry-and-trade/7':
        this.categoryTitle = 'category-exim-service_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/7/create':
        this.categoryTitle = 'category-exim-service_category_title';
        this.categorySubTitle = 'category-exim-service-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/7';
        break;
      case this._PARENT_MENU + 'industry-and-trade/7/hide':
        this.categoryTitle = 'category-exim-service_category_title';
        this.categorySubTitle = 'category-exim-service-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/7';
        break;

      case this._PARENT_MENU + 'industry-and-trade/8':
        this.categoryTitle = 'category-price-stabilized-good_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/8/create':
        this.categoryTitle = 'category-price-stabilized-good_category_title';
        this.categorySubTitle = 'category-price-stabilized-good-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/8';
        break;
      case this._PARENT_MENU + 'industry-and-trade/8/hide':
        this.categoryTitle = 'category-price-stabilized-good_category_title';
        this.categorySubTitle = 'category-price-stabilized-good-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/8';
        break;

      case this._PARENT_MENU + 'industry-and-trade/9':
        this.categoryTitle = 'category-unit_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/9/create':
        this.categoryTitle = 'category-unit_category_title';
        this.categorySubTitle = 'category-unit-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/9';
        break;
      case this._PARENT_MENU + 'industry-and-trade/9/hide':
        this.categoryTitle = 'category-unit_category_title';
        this.categorySubTitle = 'category-unit-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/9';
        break;

      case this._PARENT_MENU + 'industry-and-trade/10':
        this.categoryTitle = 'category-prod-eqpt-gas-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/10/create':
        this.categoryTitle = 'category-prod-eqpt-gas-title';
        this.categorySubTitle = 'category-prod-eqpt-gas-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/10';
        break;
      case this._PARENT_MENU + 'industry-and-trade/10/hide':
        this.categoryTitle = 'category-prod-eqpt-gas-title';
        this.categorySubTitle = 'category-prod-eqpt-gas-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/10';
        break;
      case this._PARENT_MENU + 'industry-and-trade/11':
        this.categoryTitle = 'category-prod-eqpt-chemical-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/11/create':
        this.categoryTitle = 'category-prod-eqpt-chemical-title';
        this.categorySubTitle = 'category-prod-eqpt-chemical-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/11';
        break;
      case this._PARENT_MENU + 'industry-and-trade/11/hide':
        this.categoryTitle = 'category-prod-eqpt-chemical-title';
        this.categorySubTitle = 'category-prod-eqpt-chemical-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/11';
        break;
      case this._PARENT_MENU + 'industry-and-trade/12':
        this.categoryTitle = 'category-prod-eqpt-wine-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/12/create':
        this.categoryTitle = 'category-prod-eqpt-wine-title';
        this.categorySubTitle = 'category-prod-eqpt-wine-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/12';
        break;
      case this._PARENT_MENU + 'industry-and-trade/12/hide':
        this.categoryTitle = 'category-prod-eqpt-wine-title';
        this.categorySubTitle = 'category-prod-eqpt-wine-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/12';
        break;
      case this._PARENT_MENU + 'industry-and-trade/13':
        this.categoryTitle = 'category-prod-eqpt-electric-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/13/create':
        this.categoryTitle = 'category-prod-eqpt-electric-title';
        this.categorySubTitle = 'category-prod-eqpt-electric-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/13';
        break;
      case this._PARENT_MENU + 'industry-and-trade/13/hide':
        this.categoryTitle = 'category-prod-eqpt-electric-title';
        this.categorySubTitle = 'category-prod-eqpt-electric-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/13';
        break;
      case this._PARENT_MENU + 'industry-and-trade/14':
        this.categoryTitle = 'category-prod-eqpt-food-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/14/create':
        this.categoryTitle = 'category-prod-eqpt-food-title';
        this.categorySubTitle = 'category-prod-eqpt-food-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/14';
        break;
      case this._PARENT_MENU + 'industry-and-trade/14/hide':
        this.categoryTitle = 'category-prod-eqpt-food-title';
        this.categorySubTitle = 'category-prod-eqpt-food-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/14';
        break;
      case this._PARENT_MENU + 'industry-and-trade/15':
        this.categoryTitle = 'category-prod-eqpt-petrol-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/15/create':
        this.categoryTitle = 'category-prod-eqpt-petrol-title';
        this.categorySubTitle = 'category-prod-eqpt-petrol-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/15';
        break;
      case this._PARENT_MENU + 'industry-and-trade/15/hide':
        this.categoryTitle = 'category-prod-eqpt-petrol-title';
        this.categorySubTitle = 'category-prod-eqpt-petrol-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/15';
        break;
      case this._PARENT_MENU + 'industry-and-trade/16':
        this.categoryTitle = 'category-prod-eqpt-tobacco-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/16/create':
        this.categoryTitle = 'category-prod-eqpt-tobacco-title';
        this.categorySubTitle = 'category-prod-eqpt-tobacco-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/16';
        break;
      case this._PARENT_MENU + 'industry-and-trade/16/hide':
        this.categoryTitle = 'category-prod-eqpt-tobacco-title';
        this.categorySubTitle = 'category-prod-eqpt-tobacco-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/16';
        break;
      case this._PARENT_MENU + 'industry-and-trade/17':
        this.categoryTitle = 'category-prod-eqpt-it-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/17/create':
        this.categoryTitle = 'category-prod-eqpt-it-title';
        this.categorySubTitle = 'category-prod-eqpt-it-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/17';
        break;
      case this._PARENT_MENU + 'industry-and-trade/17/hide':
        this.categoryTitle = 'category-prod-eqpt-it-title';
        this.categorySubTitle = 'category-prod-eqpt-it-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/17';
        break;
      case this._PARENT_MENU + 'industry-and-trade/18':
        this.categoryTitle = 'category-fresh-food-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/18/create':
        this.categoryTitle = 'category-fresh-food-title';
        this.categorySubTitle = 'category-fresh-food-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/18';
        break;
      case this._PARENT_MENU + 'industry-and-trade/18/hide':
        this.categoryTitle = 'category-fresh-food-title';
        this.categorySubTitle = 'category-fresh-food-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/18';
        break;
      case this._PARENT_MENU + 'industry-and-trade/19':
        this.categoryTitle = 'category-product-quality-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/19/create':
        this.categoryTitle = 'category-product-quality-title';
        this.categorySubTitle = 'category-product-quality-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/19';
        break;
      case this._PARENT_MENU + 'industry-and-trade/19/hide':
        this.categoryTitle = 'category-product-quality-title';
        this.categorySubTitle = 'category-product-quality-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/19';
        break;
      case this._PARENT_MENU + 'industry-and-trade/20':
        this.categoryTitle = 'category-product-of-industry_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/20/create':
        this.categoryTitle = 'category-product-of-industry_category_title';
        this.categorySubTitle = 'category-product-of-industry-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/20';
        break;
      case this._PARENT_MENU + 'industry-and-trade/20/hide':
        this.categoryTitle = 'category-product-of-industry_category_title';
        this.categorySubTitle = 'category-product-of-industry-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/20';
        break;
      case this._PARENT_MENU + 'industry-and-trade/23':
        this.categoryTitle = 'category-support-industry-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/23/create':
        this.categoryTitle = 'category-support-industry-title';
        this.categorySubTitle = 'category-support-industry-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/23';
        break;
      case this._PARENT_MENU + 'industry-and-trade/24':
        this.categoryTitle = 'category-commodity-market-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/24/create':
        this.categoryTitle = 'category-commodity-market-title';
        this.categorySubTitle = 'category-commodity-market-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/24';
        break;
      case this._PARENT_MENU + 'industry-and-trade/25':
        this.categoryTitle = 'category-chemistry-title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/25/create':
        this.categoryTitle = 'category-chemistry-title';
        this.categorySubTitle = 'category-chemistry-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/25';
        break;
      case this._PARENT_MENU + 'industry-and-trade/26':
        this.categoryTitle = 'category-ins-field_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/26/create':
        this.categoryTitle = 'category-ins-field_category_title';
        this.categorySubTitle = 'category-ins-field-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/26';
        break;
      case this._PARENT_MENU + 'industry-and-trade/26/hide':
        this.categoryTitle = 'category-ins-field_category_title';
        this.categorySubTitle = 'category-ins-field-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/26';
        break;
      case this._PARENT_MENU + 'industry-and-trade/27':
        this.categoryTitle = 'category-commer-field_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/27/create':
        this.categoryTitle = 'category-commer-field_category_title';
        this.categorySubTitle = 'category-commer-field-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/27';
        break;
      case this._PARENT_MENU + 'industry-and-trade/27/hide':
        this.categoryTitle = 'category-commer-field_category_title';
        this.categorySubTitle = 'category-commer-field-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/27';
        break;
      case this._PARENT_MENU + 'industry-and-trade/28':
        this.categoryTitle = 'category-energy-field_category_title';
        this.categorySubTitle = '';
        break;
      case this._PARENT_MENU + 'industry-and-trade/28/create':
        this.categoryTitle = 'category-energy-field_category_title';
        this.categorySubTitle = 'category-energy-field-create';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/28';
        break;
      case this._PARENT_MENU + 'industry-and-trade/28/hide':
        this.categoryTitle = 'category-energy-field_category_title';
        this.categorySubTitle = 'category-energy-field-hide-title';
        this.activeUrl = this._PARENT_MENU + 'industry-and-trade/28';
        break;
      case '/category/industry-and-trade/29':
        this.categoryTitle = 'category-inspection-field_category_title';
        this.categorySubTitle = '';
        break;
      case '/category/industry-and-trade/29/create':
        this.categoryTitle = 'category-inspection-field_category_title';
        this.categorySubTitle = 'category-inspection-field-create';
        this.activeUrl = '/category/industry-and-trade/29';
        break;
    }

    if (this.activeUrl.includes(this._PARENT_MENU + 'shared/7/update/')) {
      this.categoryTitle = 'category-department_category_title';
      this.categorySubTitle = 'category-department-update';
      this.activeUrl = this._PARENT_MENU + 'shared/7';
    } else if (
      this.activeUrl.includes(this._PARENT_MENU + 'shared/8/update/')
    ) {
      this.categoryTitle = 'category-position_category_title';
      this.categorySubTitle = 'category-position-update';
      this.activeUrl = this._PARENT_MENU + 'shared/8';
    } else if (
      this.activeUrl.includes(this._PARENT_MENU + 'shared/9/detail/')
    ) {
      this.categoryTitle = 'category-enterprise-title';
      this.categorySubTitle = 'category-enterprise-detail';
      this.activeUrl = this._PARENT_MENU + 'shared/9';
    } else if (
      this.activeUrl.includes(this._PARENT_MENU + 'shared/15/update/')
    ) {
      this.categoryTitle = 'category-career_title';
      this.categorySubTitle = 'category-career-update';
      this.activeUrl = this._PARENT_MENU + 'shared/8';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/1/update/'
      )
    ) {
      this.categoryTitle = 'category-economic-sector_category_title';
      this.categorySubTitle = 'category-economic-sector-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/1';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/2/update/'
      )
    ) {
      this.categoryTitle = 'category-product-sector_category_title';
      this.categorySubTitle = 'category-product-sector-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/2';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/3/update/'
      )
    ) {
      this.categoryTitle = 'category-exim-good_category_title';
      this.categorySubTitle = 'category-exim-good-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/3';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/4/update/'
      )
    ) {
      this.categoryTitle = 'category-business-admstr-unit-type_category_title';
      this.categorySubTitle = 'category-business-admstr-unit-type-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/4';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/5/update/'
      )
    ) {
      this.categoryTitle = 'category-ins-trade-sector_category_title';
      this.categorySubTitle = 'category-ins-trade-sector-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/5';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/6/update/'
      )
    ) {
      this.categoryTitle = 'category-ins-trade-target_category_title';
      this.categorySubTitle = 'category-ins-trade-target-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/6';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/7/update/'
      )
    ) {
      this.categoryTitle = 'category-exim-service_category_title';
      this.categorySubTitle = 'category-exim-service-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/7';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/8/update/'
      )
    ) {
      this.categoryTitle = 'category-price-stabilized-good_category_title';
      this.categorySubTitle = 'category-price-stabilized-good-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/8';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/9/update/'
      )
    ) {
      this.categoryTitle = 'category-unit_category_title';
      this.categorySubTitle = 'category-unit-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/9';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/10/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-gas-title';
      this.categorySubTitle = 'category-prod-eqpt-gas-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/10';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/11/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-chemical-title';
      this.categorySubTitle = 'category-prod-eqpt-chemical-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/11';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/12/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-wine-title';
      this.categorySubTitle = 'category-prod-eqpt-wine-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/12';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/13/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-electric-title';
      this.categorySubTitle = 'category-prod-eqpt-electric-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/13';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/14/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-food-title';
      this.categorySubTitle = 'category-prod-eqpt-food-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/14';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/15/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-petrol-title';
      this.categorySubTitle = 'category-prod-eqpt-petrol-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/15';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/16/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-tobacco-title';
      this.categorySubTitle = 'category-prod-eqpt-tobacco-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/16';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/17/update/'
      )
    ) {
      this.categoryTitle = 'category-prod-eqpt-it-title';
      this.categorySubTitle = 'category-prod-eqpt-it-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/17';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/18/update/'
      )
    ) {
      this.categoryTitle = 'category-fresh-food-title';
      this.categorySubTitle = 'category-fresh-food-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/18';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/19/update/'
      )
    ) {
      this.categoryTitle = 'category-product-quality-title';
      this.categorySubTitle = 'category-product-quality-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/19';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/20/update/'
      )
    ) {
      this.categoryTitle = 'category-product-of-industry_category_title';
      this.categorySubTitle = 'category-product-of-industry-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/20';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/21/update/'
      )
    ) {
      this.categoryTitle = 'category-promulgate-agency-title';
      this.categorySubTitle = 'category-promulgate-agency-update-title';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/21';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/22/update/'
      )
    ) {
      this.categoryTitle = 'category-legal-document-title';
      this.categorySubTitle = 'category-legal-document-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/22';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/22/detail/'
      )
    ) {
      this.categoryTitle = 'category-legal-document-title';
      this.categorySubTitle = 'category-legal-document-detail';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/22';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/22/assign/'
      )
    ) {
      this.categoryTitle = 'category-legal-document-title';
      this.categorySubTitle = 'category-legal-document-assign-admstr-proced';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/22';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/23/update/'
      )
    ) {
      this.categoryTitle = 'category-support-industry-title';
      this.categorySubTitle = 'category-support-industry-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/23';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/24/update/'
      )
    ) {
      this.categoryTitle = 'category-commodity-market-title';
      this.categorySubTitle = 'category-commodity-market-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/24';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/25/update/'
      )
    ) {
      this.categoryTitle = 'category-chemistry-title';
      this.categorySubTitle = 'category-chemistry-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/25';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/26/update/'
      )
    ) {
      this.categoryTitle = 'category-ins-field_category_title';
      this.categorySubTitle = 'category-ins-field-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/26';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/27/update/'
      )
    ) {
      this.categoryTitle = 'category-commer-field_category_title';
      this.categorySubTitle = 'category-commer-field-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/27';
    } else if (
      this.activeUrl.includes(
        this._PARENT_MENU + 'industry-and-trade/28/update/'
      )
    ) {
      this.categoryTitle = 'category-energy-field_category_title';
      this.categorySubTitle = 'category-energy-field-update';
      this.activeUrl = this._PARENT_MENU + 'industry-and-trade/28';
    } else if (
      this.activeUrl.includes('/category/industry-and-trade/29/detail/')
    ) {
      this.categoryTitle = 'category-inspection-field_category_title';
      this.categorySubTitle = 'category-inspection-field-detail';
      this.activeUrl = '/category/industry-and-trade/29';
    } else if (
      this.activeUrl.includes('/category/industry-and-trade/29/update/')
    ) {
      this.categoryTitle = 'category-inspection-field_category_title';
      this.categorySubTitle = 'category-inspection-field-update';
      this.activeUrl = '/category/industry-and-trade/29';
    }
  }

  private _exportExcel(
    objClassCode: string,
    moduleUrl: string,
    searchKey: string,
    code: string
  ) {
    this._exportService
      .exportExcel(objClassCode, moduleUrl, searchKey, code)
      .subscribe(
        (rs) => {
          Basic.exportExcel(rs, objClassCode);
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  //#endregion
}
