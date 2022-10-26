import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { UserService } from '../shared/services/user.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
// import { UpdateRoleModalComponent } from '../update-role-modal/update-role-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import { UsersModel } from '../shared/models/user.model';
import { Constant } from '@core/constant/AnyConstant';
import { AuthService } from '@app/core/services/auth/auth.service';

@Component({
  selector: 'app-token-user',
  templateUrl: './token-user.component.html',
  styleUrls: ['./token-user.component.scss']
})
export class TokenUserComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  listUsers: UsersModel[] = [];
  totalUsers: number = 0;
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort
  sort: string = "desc";
  sortBy: string = "createdAt";

  @ViewChild(ConfirmModalComponent) deleteModal;

  title: string;
  subTitle: string;
  modalType: string;

  totalRowOfTable: number = 0;

  constructor(public authService: AuthService, public userService: UserService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sort ? data.sort : "desc";
      this.sortBy = data.sortBy ? data.sortBy : "createdAt";
    })
  }

  ngOnInit(): void {
    this.loadData();
  }

  changeUrl(){
    this.basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey
    });
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData();
  }

  search($event){
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }

  checkType(value){
    return typeof value;
  }

  loadData(){
    this.isShowLoading = true;
    this.userService.getListTokenUserPaging(this.page, this.pageSize, this.searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalUsers = data.totalElements;
        this.totalRowOfTable = data.totalElements;
        this.listUsers = data.content as UsersModel[];
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  detail(id: string){
    this.routerService.navigate(['system-management/token/detail', id], {queryParams: {}});
  }

  create(){
    this.routerService.navigate(['system-management/token/create'], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate(['system-management/token/update', id], {queryParams: {}});
  }

  delete(id: string){
    this.title = "user-confirmdelete_title";
    this.subTitle = "user-confirmdelete_subtitle";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: id
    }
    this.deleteModal.open(data);
  }

  submit($event){
    if ($event.type === "delete"){
      this.deleteModal.close();
      this._deleteUser($event.id);
    } 
  }

  checkAvatarUrl(str: string){
    if (str) return true;
    else return false;
  }

  //delete and reset pass
  _deleteUser(id: string){
    this.userService.deleteTokenUser(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('user-delete-success'));
        this.loadData();
        this.page = 1;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
