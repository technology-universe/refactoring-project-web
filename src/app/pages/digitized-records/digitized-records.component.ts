import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { department } from './share/modal/model';
import { ServiceDigitizedRecordsService } from './share/service/service-digitized-records.service';

@Component({
  selector: 'app-digitized-records',
  templateUrl: './digitized-records.component.html',
  styleUrls: ['./digitized-records.component.scss']
})
export class DigitizedRecordsComponent implements OnInit {
  department: department[] = [];
  // newData: any[] = [];
  // _objectData = [];
  totalDocs: number = 5;
  // objectData = [];
  //pagination
  page: number = 1;
  pageSize: number = 8;
  // layerFields: any[] = [];
  //search
  searchKey: string = "";
  // url: string = "";
  //sort
  // sort: string = "asc";
  // sortBy: string = "code";
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectboxTitle: string = "search-widget-selectbox_title-department";


  listData: any;
  objectData: any;
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router
  ) { }

  ngOnInit(): void {
    this.getListDepartment();
    this.loadData();
  }
  changePage($event) {
    this.page = $event as number;
    // this.changeIndex();
    // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }
  getListDepartment() {
    try {
      this.service.getListDepartment().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let newArr = result.data;
          let dataNull = {
            name: "--- Chọn phòng ban ---",
            code: ""
          }
          newArr.unshift(dataNull);
          this.department = newArr;
        } else {
          if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
  onChangeDepartment(e) {
    let a = e.data.code;
  }
  viewDetail(row) {
    this.routerService.navigate(['/digitized-records', row.id])

  }
  loadData() {
    try {
      this.service.getData().subscribe(rs => {
        console.log(rs)
        this.objectData = Object.keys(rs[0])
        this.listData = rs
        // let result = rs as ApiReturnModel;
        // if (result.code == 0) {

        // } else {
        //   if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
        // }
      }, error => {
        if (error.statusText && error.statusText == "Unknown Error") {
          this.toast.error(this.translate.instant("globle_system_error"))
        }
        else this.toast.error(error.statusText);

      })
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
