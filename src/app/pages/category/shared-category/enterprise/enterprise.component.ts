import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { TranslateService } from '@ngx-translate/core';
import { LgspService } from '@app/pages/category/shared/services/lgsp.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { EnterpriseModel } from '../../shared/models/enterprise.model';
import { EnterpriseService } from '../../shared/services/enterprise.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';

@Component({
  selector: 'app-enterprise',
  templateUrl: './enterprise.component.html',
  styleUrls: ['./enterprise.component.scss']
})
export class EnterpriseComponent implements OnInit {

  //pagination
  page: number
  pageSize: number = 10;
  listEnterprise: EnterpriseModel[] = []
  numOfPage: any
  searchKey: string = ""
  sortBy: string = 'code'
  sortOrder: string = 'asc'
  isSearch: boolean = false;
  isLoading: boolean = false;

  constructor(public authService: AuthService, private router: Router, private service: EnterpriseService, public toast: ToastrService,
    private basicService: BasicService, public activatedRoute: ActivatedRoute, private routerService: Router,
    public translate: TranslateService, private userPermService: UserPermissionService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sortOrder = data.sortBy ? data.sortBy : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.getEnterprise(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  isAdmin() {
    return this.userPermService.isAdmin()
  }

  getEnterprise(page: number, sortBy: string, sortOrder: string, searchKey: string) {
    try {
      this.service.getListPaging(page, sortBy, sortOrder, searchKey).subscribe(data => {
        let result = data as ApiReturnModel
        if (result.code === 0) {
          this.listEnterprise = result.data.content
          this.numOfPage = result.data.totalElements
        }
        else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
        else this.toast.error(error.statusText);
      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event) {
    this.page = 1
    this.isSearch = true
    this.searchKey = $event['search_string']
    this.getEnterprise(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  changePage($event) {
    this.page = $event as number;
    this.getEnterprise(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  detail(id: string) {
    this.routerService.navigate(['category/shared/9/detail', id], { queryParams: {} });
  }

  syncConfig() { }
}
