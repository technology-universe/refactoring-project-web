import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ApiReturnModel, ChangeURLModel, ListPagingModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { EditDigitizedRecordsComponent } from './edit-digitized-records/edit-digitized-records.component';
import { ViewRecordComponent } from './reused/view-record/view-record.component';
import { DataOld, department } from './share/modal/model';
import { ServiceDigitizedRecordsService } from './share/service/service-digitized-records.service';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-digitized-records',
  templateUrl: './digitized-records.component.html',
  styleUrls: ['./digitized-records.component.scss']
})
export class DigitizedRecordsComponent implements OnInit {
  type: string;
  department: department[] = [];
  admstrProcedSector:any[]=[];
  // departmentSelect:string;
  totalDocs: number = 0;
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  departmentID: string = '';
  queryParam: string;
  sort: string = "asc";
  sortBy: string = "id";
  typeCode: string = 'ent';
  searchInput: string = '';
  admsProcedSectorCode:string='';
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  // selectboxTitle: string = "search-widget-selectbox_title-department";
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;
  @ViewChild(EditDigitizedRecordsComponent) modalEdit: EditDigitizedRecordsComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;

  listData: DataOld[] = [];
  dataTableFilter: DataOld[] = [];
  dataTable: DataOld[] = [];
  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute,
    public BasicService: BasicService,
    public router: ActivatedRoute,

  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sortOrder ? data.sortOrder : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "id";
      
      if(!this.departmentID){
        this.departmentID = data.departmentCode ? data.departmentCode : 'QLCN';
      }
      this.admsProcedSectorCode = data.admsProcedSectorCode ? data.admsProcedSectorCode : "";

      // this.service.sharedepartmentCode(this.departmentID);
      // this.departmentSelect =this.departmentID;
      if (this.searchKey) {
        this.searchInput = decodeURIComponent(this.searchKey)
      }
      this.changeUrl()
    })

  }

  ngOnInit(): void {
    this.getListDepartment();
    this.loadData();
    this.getAdmstrProcedSector();

    // this.loadDataNotPag();

  }
  // changePage($event) {
  //   this.page = $event as number;
  //   // this.changeIndex();
  //   // this.loadData();
  // }

  search($event) {
    // let a = $event;
    // console.log(a)
    // let sear = a.trim().toLowerCase();
    // let objectKey = ['businessCode','businessName']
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
    this.searchKey = $event;
    this.loadData();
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
          // console.log(this.department)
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
  onChangeAdmsProcedSector(e){
    this.admsProcedSectorCode = e.target.value;
    this.loadData();
  }
  onChangeDepartment(e) {
    this.departmentID = e.target.value;
    this.loadData();
    // this.loadDataNotPag();
    // this.service.sharedepartmentCode(this.departmentID)
  }
  // viewDetail(row) {
  //   this.routerService.navigate(['/digitized-records', row.id])
  // }
  getAdmstrProcedSector() {
    try {
      this.service.getAdmstrProcedSector().subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          // console.log(result.data)
          let newArr = result.data;
          let dataNull = {
            name: "--- Lĩnh vực ---",
            code: ""
          }
          newArr.unshift(dataNull);
          this.admstrProcedSector = newArr;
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
  loadData() {
    try {
      this.service.getData(this.page, this.sortBy, this.sort, this.searchKey, this.departmentID, this.typeCode,this.admsProcedSectorCode).subscribe(rs => {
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

  loadDataNotPag() {
    if (this.departmentID == '') return;
    try {
      this.service.getDataNotPag(this.departmentID).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          // console.log(data)
          // this.service.shareCompany(data)

          // const grouped = this.groupBy(data, pet => pet.businessCode);
          // console.log(grouped)
          this.checkData(data);
          this.changeUrl();
          // this.totalDocs = data.totalElements;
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
  // groupBy(list, keyGetter) {
  //   const map = new Map();
  //   list.forEach((item) => {
  //     const key = keyGetter(item);
  //     const collection = map.get(key);
  //     if (!collection) {
  //       map.set(key, [item]);
  //     } else {
  //       collection.push(item);
  //     }
  //   });
  //   return map;
  // }
  checkData(data) {
    let dataFilter = data.filter(res => {
      if (res.businessCode && res.businessName) {
        return res
      }
    })
    // console.log(dataFilter)
    this.listData = dataFilter;
    this.totalDocs = this.listData.length;
    this.dataTableFilter = dataFilter;
    // this.changePage()
  }

  // changePage() {
  //   this.totalDocs = this.dataTableFilter.length;
  //   this.dataTable = this.dataTableFilter.map((row, i) => ({ id: i + 1, ...row }))
  //     .slice((this.page - 1) * this.pageSize, (this.page - 1) * this.pageSize + this.pageSize);
  // }
  changePage(e) {
    this.page = e as number;
    this.loadData();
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
      }, {
        key: "departmentCode",
        value: this.departmentID
      },
      {
        key: "admstrProcedSectorCode",
        value: this.admsProcedSectorCode
      },
      {
        key: "typeCode",
        value: 'ent'
      }] as ChangeURLModel[];
    this.BasicService.replaceUrlParams(currentUrl, data);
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
  create() {
    this.routerService.navigate(['/digitized-records/create'])

  }

  selectCompany(row) {

    this.routerService.navigate(['/digitized-records/detail'],{queryParams: {page :1,searchKey:'',sortOrder:'asc',sortBy:'id',businessCode:row.businessCode,typeCode:'file'}})

  }
}
