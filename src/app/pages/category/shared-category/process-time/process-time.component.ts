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

@Component({
  selector: 'app-process-time',
  templateUrl: './process-time.component.html',
  styleUrls: ['./process-time.component.scss']
})
export class ProcessTimeComponent implements OnInit {

  //pagination
  page: number
  pageSize: number = 10;
  listProcessTime: ProcessTimeModel[] = []
  searchKey: string = ""
  sortBy: string = 'code'
  sortOrder: string = 'asc'
  differ: any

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
      if (error.statusText && error.statusText == "Unknown Error") this.toast.error(this.translate.instant("global_system_error"));
      else this.toast.error(error.statusText);
    })
  }

  loadData(sortOrder: string, sortBy: string, searchKey: string) {
    try {
      this.getList(sortBy, sortOrder, searchKey);
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }

  search($event) {
    this.page = 1
    this.searchKey = $event['search_string']

    this.loadData(this.sortOrder, this.sortBy, this.searchKey);
  }
}
