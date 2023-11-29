import { Component, OnInit, ViewChild } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LgspService } from '../shared/services/lgsp.service';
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
import { LGSPsModel } from '../shared/models/lgsp.model';
import { Basic } from '@app/core/lib/basic';
@Component({
  selector: 'app-lgsp-connect',
  templateUrl: './lgsp-connect.component.html',
  styleUrls: ['./lgsp-connect.component.scss']
})
export class LgspConnectComponent implements OnInit {

  scrollbarConfig: PerfectScrollbarConfigInterface =  { suppressScrollX: false };
  listLgsp: LGSPsModel[] = [];
  totalLgsps: number = 0;
  isShowLoading: boolean = false;
  //pagination
  page: number;
  pageSize: number = 10;
  //search
  searchKey: string = "";
  //sort

  sortBy: string = "createdAt";
  sortOrder:string = "desc"

  @ViewChild(ConfirmModalComponent) deleteModal;

  title: string;
  subTitle: string;
  modalType: string;

  totalRowOfTable: number = 0;

  constructor(public authService: AuthService, public lgspService: LgspService, private routerService: Router, public activatedRoute: ActivatedRoute, 
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sortOrder = data.sortOrder ? data.sortOrder : "desc";
      this.sortBy = data.sortBy ? data.sortBy : "createdAt";
    })
  }

  ngOnInit(): void {
    this.loadData();
  }

  formatDate(date: string){
    return Basic.formatDate(date);
  }
  
  changeUrl(){
    this.basicService.setParamsURL({
      page: this.page,
      sortOrder: this.sortOrder,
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
    this.lgspService.getListLGSPPaging(this.page, this.pageSize, this.searchKey).subscribe(rs => {
      this.isShowLoading = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.changeUrl();
        let data = result.data as ListPagingModel;
        this.totalLgsps = data.totalElements;
        this.totalRowOfTable = data.numOfElements;
        this.listLgsp = data.content as LGSPsModel[];
        let index = (this.page - 1) * 10;
        this.listLgsp.forEach(lgsp =>{
          lgsp.stt = index + 1;
          index += 1;
        })
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isShowLoading = false;
      this.toast.error(error.message);
    })
  }

  detail(id: string){
    this.routerService.navigate(['system-management/lgsp/detail', id], {queryParams: {}});
  }

  create(){
    this.routerService.navigate(['system-management/lgsp/create'], {queryParams: {}});
  }

  edit(id: string){
    this.routerService.navigate(['system-management/lgsp/update', id], {queryParams: {}});
  }

  permission_token(id:string){
    this.routerService.navigate(['system-management/lgsp/permission', id], {queryParams: {}});
  }
  delete(id: string){
    this.title = "lgsp-confirmdelete_title";
    this.subTitle = "lgsp-confirmdelete_subtitle";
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
    this.lgspService.deleteLGSP(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('lgsp-delete-success'));
        if(this.totalRowOfTable == 1 && this.page > 1)
        {
          this.page -= 1;
        }
        this.loadData();     
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
}
