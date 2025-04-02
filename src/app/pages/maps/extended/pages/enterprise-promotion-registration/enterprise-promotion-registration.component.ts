import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  LayerFieldsModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { ExtendedDataService } from '../../shared/services/extended-data.service';
import { BasicService } from '@core/services/basic/basic.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from '@app/core/lib/basic';
import '../../../../../core/extensions/string-extension';
import { DatePipe, DecimalPipe } from '@angular/common';
import { environment } from '@env/environment';

@Component({
  selector: 'app-enterprise-promotion-registration',
  templateUrl: './enterprise-promotion-registration.component.html',
  styleUrls: ['./enterprise-promotion-registration.component.scss'],
  providers: [DecimalPipe, DatePipe],

})
export class EnterprisePromotionRegistrationComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  @ViewChild('descriptionText', { static: false }) descriptionText!: ElementRef<HTMLSpanElement>;


  //#endregion

  //#region Constant

  readonly PERMISSION_VIEW_TYPE: PermissionType = PermissionType.view;
  readonly PERMISSION_UPDATE_TYPE: PermissionType = PermissionType.update;
  readonly PERMISSION_CREATE_TYPE: PermissionType = PermissionType.create;
  readonly PERMISSION_DELETE_TYPE: PermissionType = PermissionType.delete;

  //#endregion

  //#region Variable

  currentLayer: LayerListModel = new LayerListModel();
  currentObjFields: LayerFieldsModel[] = [];
  currentMenuRoute: string = Basic.getLocationPathName();
  extendedCode: string = this.currentMenuRoute.replace(
    '/data-management/extended/',
    ''
  );
  showingData: any[] = [];
  notShowingFields: string[] = ['id', 'createdat', 'updatedat', 'statusupdat'];
  totalData: number = 0;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = '';
  //sort
  sort: string = 'asc';
  sortBy: string = 'Code';

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;
  isExpanded = false;
  showMore = false;
  hasOverflow = false; 

  environment = environment;
  //#endregion

  //#region Constructor

  constructor(
    private _extendedDataService: ExtendedDataService,
    private _authService: AuthService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _toastService: ToastrService,
    private _basicService: BasicService,
    private _translateService: TranslateService,
    private _userPermService: UserPermissionService,
    private cdr: ChangeDetectorRef,
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'Code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.loadObjClassData();
    this.loadObjFieldsData();
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }
  ngAfterViewInit() {
    this.checkOverflow();
  }

  checkOverflow() {
    const checkElement = () => {
      if (this.descriptionText?.nativeElement && this.currentLayer?.decription) {
        const element = this.descriptionText.nativeElement;
        if (!this.isExpanded) {
          this.hasOverflow = element.scrollHeight > element.clientHeight;
        }
        this.showMore = this.hasOverflow;
        this.cdr.detectChanges();
      } else {
        setTimeout(checkElement, 100);
      }
    };
    setTimeout(checkElement, 0);
  }

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }
  //#endregion

  //#region Data

  loadObjClassData() {
    this._extendedDataService
      .getExtendedObjClassByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentLayer = result.data[0] as LayerListModel;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  loadObjFieldsData() {
    this._extendedDataService
      .getListObjFieldsByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentObjFields = result.data;
            this.currentObjFields = this.currentObjFields.filter(
              (objField) =>
                !this.notShowingFields.includes(objField.code.toLowerCase())
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this._toastService.error(error.message);
        }
      );
  }

  loadData(
    layerCode: string,
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    this.isShowLoading = true;
    this._extendedDataService
      .getListPaging(layerCode, page, sort, sortBy, searchKey)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.showingData = data.content;
            this.totalData = data.totalElements;
            this.changeUrl();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastService.error(result.message);
          }
        },
        (error) => {
          this.isShowLoading = false;
          this._toastService.error(error.message);
        }
      );
  }

  //#endregion

  //#region Event

  handleBack() {
    this._routerService.navigate([`data-management/extended`], {
      queryParams: {},
    });
  }
  handleGoToLocalPromotionPage(code: string) {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/${code}/LocalPromotion`],
      { queryParams: {} }
    );
  }
  handleChangePage($event) {
    this.page = $event as number;
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(
      this.extendedCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  handleGoToCreatePage() {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/create`],
      { queryParams: {} }
    );
  }

  handleGoToDetailPage(id: string) {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/detail`, id],
      { queryParams: {} }
    );
  }

  handleGoToEditPage(id: string) {
    this._routerService.navigate(
      [`data-management/extended/${this.extendedCode}/update`, id],
      { queryParams: {} }
    );
  }

  handleOpenDeleteModal(id: string) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(id);
  }

  handleSubmitDelete($event) {
    let id = $event;
    this._extendedDataService.deleteData(this.extendedCode, id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant('global_delete_success')
          );
          this._deleteModal.close();
          this.loadData(
            this.extendedCode,
            this.page,
            this.sort,
            this.sortBy,
            this.searchKey
          );
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Method
  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermission(objClass, type);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }
  //#endregion
}
