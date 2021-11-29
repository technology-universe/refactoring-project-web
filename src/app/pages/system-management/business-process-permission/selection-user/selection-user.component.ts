import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '@app/core/services/auth/auth.service';
import { TranslateService } from '@ngx-translate/core';
import { UserService } from '@app/pages/system-management/shared/services/user.service';
import { UserDataModel } from '@shared/models/auth.model';

@Component({
  selector: 'selection-user',
  templateUrl: './selection-user.component.html',
  styleUrls: ['./selection-user.component.scss']
})
export class SelectionUserComponent implements OnInit {

  @Output() onSelectedUser = new EventEmitter<UserDataModel>();

  listUsers: UserDataModel[] = [];
  totalUsers: number = 0;
  
  selectedUserId: string = "";
  selectedUser: UserDataModel;

  selectedCriteria: string = "";

  //pagination
  page: number = 1;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  constructor(private authService: AuthService, public activatedRoute: ActivatedRoute, public toast: ToastrService, private basicService: BasicService, 
    public translate: TranslateService, private userService: UserService) { 
      this.activatedRoute.queryParams.subscribe(data => {
        this.page = data.page ? parseInt(data.page) : 1;
        this.searchKey = data.searchKey ? data.searchKey : "";
        this.sort = data.sort ? data.sort : "desc";
        this.sortBy = data.sortBy ? data.sortBy : "createdAt";
      })
    }

  ngOnInit(): void {
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  changeUrl(){
    let currentUrl = window.location.pathname;
    let data = [{
      key: "page",
      value: this.page
    },{
      key: "sort",
      value: this.sort
    },{
      key: "sortBy",
      value: this.sortBy
    },{
      key: "searchKey",
      value: this.searchKey
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }

  loadData(page: number, sort: string, sortBy: string, searchKey: string){
    try {
      this.userService.getListPagingUsers(page, sort, sortBy, searchKey).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.listUsers = data.content as UserDataModel[];
          this.totalUsers = data.totalElements;
          if (this.listUsers.length > 0) this.onSelect(this.listUsers[0]);
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
    this.changeUrl();
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  onSelect(user: UserDataModel){
    this.selectedUser = user;
    this.selectedUserId = user.id;
    this.onSelectedUser.emit(user);
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.page, this.sort, this.sortBy, this.searchKey);
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

}
