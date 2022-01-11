import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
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
  // departmentID: string;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "id";
  typeCode: string = 'file';
  searchInput:string='';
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
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sortOrder ? data.sortOrder : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "id";
      this.typeCode = data.typeCode ? data.typeCode : "file";
      // this.departmentID = data.departmentCode ? data.departmentCode : "";
      this.businessCode = data.businessCode ? data.businessCode : "";
      if(this.searchKey){
        this.searchInput = decodeURIComponent(this.searchKey)
      }
    })
  }

  ngOnInit(): void {
    this.changeUrl();
    // this.service.departmentCodeOs.subscribe(code => {
    //   if (code != '') {
    //     this.departmentID = code;
    //   }
    // });
    this.service.businessCodeOs.subscribe(businessCode => {
      if (businessCode != '') {
        this.businessCode = businessCode;
        this.changeUrl();
      }
    })

    // this.loadDataId();
    // this.loadDataNotPag();
    this.loadData()


  }
  changeUrl() {
    let currentUrl = window.location.pathname;
    let data = [
      {
        key: "page",
        value: this.page
      }, {
        key: "sortOrder",
        value: this.sort
      }, {
        key: "sortBy",
        value: this.sortBy
      }, {
        key: "searchKey",
        value: this.searchKey
      },
      // {
      //   key: "departmentCode",
      //   value: this.departmentID
      // },
      {
        key: "typeCode",
        value: 'file'
      },      {
        key: "businessCode",
        value: this.businessCode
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
  // loadDataNotPag() {
  //   if (this.departmentID == '') return;
  //   try {
  //     this.service.getDataNotPag(this.departmentID).subscribe(rs => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         let data = result.data;
  //         this.companyDoc = data;
  //         this.loadDataTable();

  //       } else {
  //         if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
  //       }
  //     }, error => {
  //       if (error.statusText && error.statusText == "Unknown Error") {
  //         this.toast.error(this.translate.instant("globle_system_error"))
  //       }
  //       else this.toast.error(error.statusText);

  //     })
  //   } catch (error) {
  //     this.toast.error(error.statusText);
  //   }
  // }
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

    // this.changePage()
  }
  // changePage() {
  //   this.totalDocs = this.dataTableFilter.length;
  //   this.dataTable = this.dataTableFilter.map((row, i) => ({ id: i + 1, ...row }))
  //     .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  // }
  search($event) {
    // let a = $event;
    // let sear = a.trim().toLowerCase();
    // let objectKey = ['businessCode', 'code', 'docType', 'fileName', 'issuedAgency', 'name', 'expiredDate', 'issuedDate', 'textNumber']
    // if (a == '') {
    //   this.dataTableFilter = this.listData;
    // }
    // else {
    //   let filterData = this.listData.filter(x => {
    //     let row = x;

    //     for (let key of objectKey) {
    //       let cell = row[key];
    //       if (cell != null) {
    //         let cell = row[key].toString().toLowerCase()
    //         if (cell.includes(sear)) {
    //           return row
    //         }
    //       }
    //     }
    //   });
    //   this.dataTableFilter = filterData;
    // }
    // this.page = 1;
    // this.changePage();
    this.page = 1;
    this.searchKey = encodeURIComponent($event)
    // console.log(this.searchKey)
    this.loadData();
  }
  changePage(e){
    this.page = e as number;
    this.loadData();
  }

  loadData() {
    try {
      this.service.getFile(this.page, this.sortBy, this.sort, this.searchKey,this.typeCode,this.businessCode).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data as ListPagingModel;
          this.changeUrl();
          if (data.content) {
            // console.log(data.content)
            this.listData = data.content as DataOld[];
          }
          this.totalDocs = data.totalElements;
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
  back() {
    // window.history.back();
    this.BasicService.backToPreviousPage('/digitized-records');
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
          // this.changePage();
          this.confirmModal.close();
          this.loadData();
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
