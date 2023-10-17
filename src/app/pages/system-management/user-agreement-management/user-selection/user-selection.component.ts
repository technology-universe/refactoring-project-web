import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UsersModel } from '../../shared/models/user.model';
import { EntManagementService } from '../../shared/services/ent-management.service';

@Component({
  selector: 'user-selection',
  templateUrl: './user-selection.component.html',
  styleUrls: ['./user-selection.component.scss'],
})
export class UserSelectionComponent implements OnInit {
  //#region Input, Output

  @Output() onSelect = new EventEmitter<UsersModel>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  //pagination & search & sort
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  selectedUser: UsersModel;
  listUsers: UsersModel[] = [];
  totalUsers: number = 0;

  //#endregion

  //#region Constructor

  constructor(
    private _entManagementService: EntManagementService,
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'desc';
      this.sortBy = data.sortBy ? data.sortBy : 'createdAt';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  handleSelect($event) {
    const user = $event as UsersModel;
    if (!user) return;
    this.selectedUser = user;
    this.onSelect.emit(this.selectedUser);
  }

  //#endregion

  //#region Data

  private _loadData(
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string
  ) {
    this._entManagementService
      .getListPagingEnterpriseUsers(page, sort, sortBy, searchKey)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.changeUrl();
            const data = result.data as ListPagingModel;
            this.totalUsers = data.totalElements;
            this.listUsers = data.content as UsersModel[];
            this.selectedUser = this.listUsers?.[0];
            this.onSelect.emit(this.selectedUser);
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

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  checkAvatarUrl(str: string) {
    if (str) return true;
    else return false;
  }

  //#endregion
}
