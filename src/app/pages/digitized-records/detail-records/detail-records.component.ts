import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ChangeURLModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ViewRecordComponent } from '../reused/view-record/view-record.component';
import { DataOld } from '../share/modal/model';
import { ServiceDigitizedRecordsService } from '../share/service/service-digitized-records.service';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-detail-records',
  templateUrl: './detail-records.component.html',
  styleUrls: ['./detail-records.component.scss']
})
export class DetailRecordsComponent implements OnInit {
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  id: string;
  totalDocs: number = 0;
  businessCode: string;
  page: number = 1;
  pageSize: number = 8;
  departmentID: string;
  searchKey: string = "";

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectboxTitle: string = "search-widget-selectbox_title-department";
  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;

  companyDoc: DataOld[] = [];
  listData: DataOld[] = [];
  dataTableFilter: DataOld[] = [];
  dataTable: DataOld[] = [];
  // objectData: any;
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public router: ActivatedRoute,
    public activatedRoute: ActivatedRoute,
    public BasicService: BasicService

  ) {
    this.router.params.subscribe(data => {
      this.id = data.id;
    })
    this.activatedRoute.queryParams.subscribe(data => {
      this.departmentID = data.departmentCode ? data.departmentCode : "";
    })
  }

  ngOnInit(): void {
    this.changeUrl();
    this.service.departmentCodeOs.subscribe(code => {
      if (code != '') {
        this.departmentID = code;
        // console.log(this.departmentID)
        this.changeUrl();
      }
    })

    this.loadDataId();
    this.loadDataNotPag();


  }
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [{
      key: "searchKey",
      value: this.searchKey
    }, {
      key: "departmentCode",
      value: this.departmentID
    }] as ChangeURLModel[];
    this.BasicService.replaceUrlParams(currentUrl, data);

  }
  loadDataId() {
    try {
      this.service.getDataDetail(this.id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;

          this.businessCode = data.businessCode;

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
  loadDataNotPag() {
    if (this.departmentID == '') return;
    try {
      this.service.getDataNotPag(this.departmentID).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          this.companyDoc = data;
          this.loadDataTable();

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
  // checkData(data) {
  //   let dataFilter = data.filter(res => {
  //     if (res.businessCode && res.businessName) {
  //       return res
  //     }
  //   })
  //   this.listData = dataFilter;
  //   this.totalDocs = this.listData.length;
  //   this.dataTableFilter = dataFilter;
  //   this.changePage()
  // }
  // changePage($event) {
  //   this.page = $event as number;
  //   // this.changeIndex();
  //   // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  // }
  loadDataTable() {
    this.listData = this.companyDoc.filter(res2 => res2.businessCode === this.businessCode);
    this.listData = this.listData.filter(item => !item.businessName)

    this.totalDocs = this.listData.length;
    this.dataTableFilter = this.listData;

    this.changePage()
  }
  changePage() {
    this.totalDocs = this.dataTableFilter.length;
    this.dataTable = this.dataTableFilter.map((row, i) => ({ id: i + 1, ...row }))
      .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  }
  search($event) {
    let a = $event;
    let sear = a.trim().toLowerCase();
    let objectKey = ['businessCode','code','docType','fileName','issuedAgency','name','expiredDate','issuedDate','textNumber']
    if (a == '') {
      this.dataTableFilter = this.listData;
    }
    else {
      let filterData = this.listData.filter(x => {
        let row = x;
        
        for (let key of objectKey) {
          let cell = row[key];
          if (cell != null) {
            let cell = row[key].toString().toLowerCase()
            if (cell.includes(sear)) {
              return row
            }
          }
        }
      });
      this.dataTableFilter = filterData;
      // console.log(this.dataTableFilter)
    }
    this.page = 1;
    this.changePage();

    // this.searchKey = $event.search_string;
    // console.log(this.searchKey)
    // this.loadData(this.pageSize, this.page, this.sort, this.sortBy, this.searchKey, this.url);
  }


  loadData() {
    // try {
    //   this.service.getData().subscribe(rs => {
    //     let result = rs as ApiReturnModel;
    //     if (result.code == 0) {

    //     } else {
    //       if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
    //     }
    //   }, error => {
    //     if (error.statusText && error.statusText == "Unknown Error") {
    //       this.toast.error(this.translate.instant("globle_system_error"))
    //     }
    //     else this.toast.error(error.statusText);

    //   })
    // } catch (error) {
    //   this.toast.error(error.statusText);
    // }
  }
  back() {
    window.history.back();

    // this.routerService.navigate(['/digitized-records'])
  }
  viewFile(row) {
    this.modal.open(row);
  }
  edit(row) {
    this.routerService.navigate(['/digitized-records/edit', row.id])
  }
  delete(row) {
    this.confirmModal.open(row.id)
  }
  deleteData(id) {
    try {
      this.service.delete(id).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.listData = this.listData.filter(item => item.id !== id);
          this.dataTableFilter = this.listData;
          this.changePage();
          this.confirmModal.close();
          // this.loadData();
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
}
