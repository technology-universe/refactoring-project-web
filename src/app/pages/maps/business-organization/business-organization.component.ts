import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateComponent } from './create/create.component';
import { EnterpriseDpiModel } from '@app/shared/models/main.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { environment } from '@env/environment';
import { BusinessEntityService } from '@app/core/services/main/business-entity.service';

@Component({
  selector: 'app-business-organization',
  templateUrl: './business-organization.component.html',
  styleUrls: ['./business-organization.component.scss'],
})
export class BusinessOrganizationComponent implements OnInit {
  //#region Binding

  @ViewChild(CreateComponent) _actionModal: CreateComponent;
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

  //pagination
  page: number = 1;
  pageSize: number = 10;
  listEnterprise: EnterpriseDpiModel[] = [];
  numOfPage: any;
  searchKey: string = '';
  sortBy: string = 'code';
  sortOrder: string = 'asc';
  isSearch: boolean = false;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;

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
    private userPermService: UserPermissionService
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sortOrder = data.sortBy ? data.sortBy : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    this._loadEnterprise(
      this.page,
      this.sortBy,
      this.sortOrder,
      this.searchKey
    );
  }

  //#endregion

  //#region Events

  handleOpenCreateModal() {
    this._actionModal.open(null, 'create');
  }

  handleOpenUpdateModal(id: string, enterprise: any) {
    this._actionModal.open(enterprise, 'update');
  }

  handleOpenDeleteConfirmPopup(id: string) {
    this.title = 'business-entity-delete-title';
    this.subTitle = 'business-entity-delete-content';
    this.modalType = 'delete';
    let data = {
      type: 'delete',
      id: id,
    };
    this._deleteConfirmPopup.open(data);
  }

  handleSearch($event) {
    this.page = 1;
    this.isSearch = true;
    this.searchKey = $event['search_string'];
    this._loadEnterprise(
      this.page,
      this.sortBy,
      this.sortOrder,
      this.searchKey
    );
  }

  handleChangePage($event) {
    this.page = $event as number;
    this._loadEnterprise(
      this.page,
      this.sortBy,
      this.sortOrder,
      this.searchKey
    );
  }

  handleSubmitDelete($event) {
    this._deleteConfirmPopup.close();
    const id = $event.id;
    if (id) return;

    this._submitDelete(id);
  }

  //#endregion

  //#region Remote

  private _loadEnterprise(
    page: number,
    sortBy: string,
    sortOrder: string,
    searchKey: string
  ) {
    this.service.getListPaging(page, sortBy, sortOrder, searchKey).subscribe(
      (data) => {
        let result = data as ApiReturnModel;
        if (result.code === 0) {
          this.listEnterprise = result.data.content;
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

  private _submitDelete($event) {
    this._deleteConfirmPopup.close();
    this.service.deleteBusinessEntity($event.id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(this.translate.instant('global_delete_success'));
          this._loadEnterprise(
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

  //#endregion

  //#region Operators

  isAdmin() {
    return this.userPermService.isAdmin();
  }

  onActionSuccess() {
    this._loadEnterprise(
      this.page,
      this.sortBy,
      this.sortOrder,
      this.searchKey
    );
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

  //#endregion
}
