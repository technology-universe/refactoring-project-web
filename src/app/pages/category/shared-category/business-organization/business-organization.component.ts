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
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CreateComponent } from './create/create.component';
import { EnterpriseDpiModel } from '@app/shared/models/main.model';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { environment } from '@env/environment';
import { BusinessEntityService } from '../../shared/services/business-entity.service';
@Component({
  selector: 'app-business-organization',
  templateUrl: './business-organization.component.html',
  styleUrls: ['./business-organization.component.scss']
})
export class BusinessOrganizationComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  page: number = 1;
  pageSize: number = 10;
  listEnterprise: EnterpriseDpiModel[] = []
  numOfPage: any
  searchKey: string = ""
  sortBy: string = 'code'
  sortOrder: string = 'asc'
  isSearch: boolean = false;

  // action
  @ViewChild(CreateComponent) _actionModal: CreateComponent;
  @ViewChild(ConfirmModalComponent) deleteModal;

  // delete modal
  title: string;
  subTitle: string;
  modalType: string;
  environment = environment;
  enterprise = "BusinessEntity"

  constructor(public authService: AuthService, private router: Router, private service: BusinessEntityService, public toast: ToastrService,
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
      this.toast.error(error.message);
    }, () => {
      this.changeUrl();
    })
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
    this.routerService.navigate(['business-organization/detail', id], { queryParams: {} });
  }
  create() {
    // autoForm
    this._actionModal.open(null,'create');
  }
  update(id: string, enterprise:any) {
    // autoForm
    this._actionModal.open(enterprise,'update');
  }
  onActionSuccess(){
    this.getEnterprise(this.page, this.sortBy, this.sortOrder, this.searchKey);
  }

  delete(id: string){
    this.title = "category-enterprise-delete-title";
    this.subTitle = "category-enterprise-delete-content";
    this.modalType = "delete";
    let data = {
      type: "delete",
      id: id
    }
    this.deleteModal.open(data);
  }
  submit($event){
    this.deleteModal.close();
    this.service.deleteBusinessEntity($event.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant('global_delete_success'));
        this.getEnterprise(this.page, this.sortBy, this.sortOrder, this.searchKey);   
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  
  changeUrl() {
    this.basicService.setParamsURL({
        page: this.page,
        sort: this.sortOrder,
        sortBy: this.sortBy,
        searchKey: this.searchKey
    });
  } 
  parseStyle(jsonStr: string): { textColor: string; backgroundColor: string } | null {
    try {
      return JSON.parse(jsonStr);
    } catch {
      return null;
    }
  }
  
}
