import { Component, OnInit, Input } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { Router, ActivatedRoute } from '@angular/router'
import { ProcessTimeModel } from '../../shared/models/process-time.model';
import { ProcessTimeService } from '../../shared/services/process-time.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { BasicService } from '@core/services/basic/basic.service';
import { AuthService } from '@app/core/services/auth/auth.service';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from '@env/environment';
@Component({
  selector: 'app-process-time',
  templateUrl: './process-time.component.html',
  styleUrls: ['./process-time.component.scss']
})
export class ProcessTimeComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  page: number
  pageSize: number = 10;
  listProcessTime: ProcessTimeModel[] = []
  searchKey: string = ""
  sortBy: string = 'code'
  sortOrder: string = 'asc'
  differ: any
  environment = environment;
  processTime = "ProcessTime"

  constructor(public authService: AuthService, private router: Router, private service: ProcessTimeService, public toast: ToastrService,
    private basicService: BasicService, public activatedRoute: ActivatedRoute, public translate: TranslateService,
    private userPermService: UserPermissionService) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sortOrder = data.sort ? data.sort : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "code";
    })
  }

  ngOnInit(): void {
    this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  }

  isAdmin() {
    return this.userPermService.isAdmin()
  }

  getList(sortBy: string, sortOrder: string, searchKey: string) {
    this.service.getList(sortBy, sortOrder, searchKey).subscribe(data => {
      let result = data as ApiReturnModel
      if (result.code === 0) {
        this.listProcessTime = result['data']
      }
      else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(sortOrder: string, sortBy: string, searchKey: string) {
    this.getList(sortBy, sortOrder, searchKey);
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']

    this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  }
}
