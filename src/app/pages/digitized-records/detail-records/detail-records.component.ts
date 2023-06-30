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
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { saveAs } from 'file-saver';
import { HttpClient, HttpResponse } from '@angular/common/http';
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
  objClassCode: string;
  objClassSubCode: string;
  rowDepartmentCode: any;
  rowAdmstrProcedSectorCode: any;
  docPage: number = 1;
  page: number = 1;
  pageSize: number = 10;
  layerFields: LayerFieldsModel[] = []
  departmentID: string;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "id";
  typeCode: string = 'file';
  searchInput: string = '';

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  selectboxTitle: string = "search-widget-selectbox_title-department";
  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;
  objectData: any[] = [];
  allDataTable: DataOld[] = [];
  listData: any[] = [];
  dataTableFilter: DataOld[] = [];
  dataTable: DataOld[] = [];
  energy: boolean = false;
  chemical: boolean = false;

  admsProcedSectorCode: any;
  notShowingFields = ["ObjClass"];

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public router: ActivatedRoute,
    public activatedRoute: ActivatedRoute,
    public BasicService: BasicService,
    private http: HttpClient

  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sortOrder ? data.sortOrder : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "id";
      this.typeCode = data.typeCode ? data.typeCode : "file";
      this.businessCode = data.businessCode ? data.businessCode : "";
      this.objClassCode = data.objClassCode;
      this.objClassSubCode = data.objClassSubCode;
      this.departmentID = data.departmentID;
      this.admsProcedSectorCode = data.admsProcedSectorCode;
      this.rowDepartmentCode = data.rowDepartmentCode;
      this.rowAdmstrProcedSectorCode = data.rowAdmstrProcedSectorCode;
      this.docPage = data.docPage ? parseInt(data.docPage) : 1;
      if (this.searchKey) {
        this.searchInput = decodeURIComponent(this.searchKey)
      }
    })
  }

  ngOnInit(): void {
    this.loadField()
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;
    // let data = [
    //   {
    //     key: "page",
    //     value: this.page
    //   },
    //   {
    //     key: "sortOrder",
    //     value: this.sort
    //   }, 
    //   {
    //     key: "sortBy",
    //     value: this.sortBy
    //   }, 
    //   {
    //     key: "searchKey",
    //     value: this.searchKey
    //   },
    //   {
    //     key: "typeCode",
    //     value: 'file'
    //   }, 
    //   {
    //     key: "businessCode",
    //     value: this.businessCode
    //   }
    // ] as ChangeURLModel[];

    // if (this.objClassCode) {
    //   data.push({
    //     key: "objClassCode",
    //     value: this.objClassCode
    //   });
    // }
    // if (this.objClassSubCode) {
    //   data.push({
    //     key: "objClassSubCode",
    //     value: this.objClassSubCode
    //   });
    // }
    // if (this.rowDepartmentCode) {
    //   data.push({
    //     key: "rowDepartmentCode",
    //     value: this.rowDepartmentCode
    //   });
    // }
    // if (this.rowAdmstrProcedSectorCode) {
    //   data.push({
    //     key: "rowAdmstrProcedSectorCode",
    //     value: this.rowAdmstrProcedSectorCode
    //   });
    // }
    // if (this.docPage) {
    //   data.push({
    //     key: "docPage",
    //     value: JSON.stringify(this.docPage)
    //   });
    // }
    // this.BasicService.replaceUrlParams(currentUrl, data);

    const paramsExtends = {
      objClassCode: this.objClassCode,
      objClassSubCode: this.objClassSubCode,
      rowDepartmentCode: this.rowDepartmentCode,
      rowAdmstrProcedSectorCode: this.rowAdmstrProcedSectorCode,
      docPage: JSON.stringify(this.docPage)
    };

    for (const key in paramsExtends) {
      if (!paramsExtends[key]) delete paramsExtends[key];
    }

    this.BasicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
      typeCode: 'file',
      businessCode: this.businessCode,
      ...paramsExtends
    });
  }

  loadField() {
    this.service.getLayerFields("PBOldDocFile", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.layerFields = result.data as LayerFieldsModel[];
        const valueToRemove = ["objectId", "status", "id"];
        for (let a = 0; a < valueToRemove.length; a++) {
          this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== valueToRemove[a].toLowerCase());
        }
        this.loadData()
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadDataId() {
    this.service.getDataDetail(this.id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data;
        this.businessCode = data.businessCode;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event
    this.loadData();
  }

  changePage(e) {
    this.page = e as number;
    this.loadData();
  }

  loadData() {
    let paramExtends = null;
    paramExtends = {
      departmentCode: this.rowDepartmentCode ?? '',
      admstrProcedSectorCode: this.rowAdmstrProcedSectorCode ?? ''
    };
    this.service.getFile(this.page, this.sortBy, this.sort, 
      this.searchKey, this.typeCode, this.businessCode, this.objClassCode, this.objClassSubCode, paramExtends
    ).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        let data = result.data as ListPagingModel;
        this.changeUrl();
        if (data.content) {
          this.allDataTable = data.content as DataOld[];
          this.getData();
        }
        this.totalDocs = data.totalElements;} else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  getData() {
    this.objectData = [];
    this.listData = [];
    if (this.allDataTable.length > 0) {
      let type = this.allDataTable[0]?.admstrProcedSector?.code;
      const dateFormat = ["updatedAt", "createdAt", "issuedDate", "expiredDate"];
      this.checkField(type);
      this.layerFields.forEach(item => {
        if (!this.notShowingFields.includes(item.code)) {
          this.objectData.push(item.name);
        }
      });
      for (let i = 0; i < this.allDataTable.length; i++) {
        let objectData = Object.keys(this.allDataTable[i]);
        let _dataDetail = {}
        for (let key of objectData) {
          let b = this.layerFields.filter(item => item.code.toLowerCase() == key.toLowerCase());
          const obj = this.allDataTable[i][key];
          let a = dateFormat.filter(item => item == key)
          if (a.length > 0) {
            this.allDataTable[i][key] = this.FormatDateToDDMMYYY(this.allDataTable[i][key])
          }
          if (obj instanceof Object) {
            this.allDataTable[i][key] = obj.name;
          }
          if (b.length == 0) {
            _dataDetail[key] = this.allDataTable[i][key];
          }
          if (b.length > 0) {
            _dataDetail[b[0].name] = this.allDataTable[i][key];
          }
          _dataDetail['fileURL'] = this.allDataTable[i].fileURL;
          _dataDetail['fileName'] = this.allDataTable[i].fileName;

        }
        this.listData.push(_dataDetail);
      }
    }
  }
  checkField(code) {
    let removeField = [];

    this.layerFields.forEach(item => {
      if (item.parentCondition) {
        let a = JSON.parse(item?.parentCondition);
        if (!a.includes(code)) {
          removeField.push(item.code)
        }
      }
    });
    for (let i = 0; i < removeField.length; i++) {
      this.layerFields = this.layerFields.filter(item => item.code.toLowerCase() !== removeField[i].toLowerCase())
    }
  }
  FormatDateToDDMMYYY(date) {
    let newDate = "";

    if (date) {
      let spliTime = date.split(" ");
      let arr = [];
      if (date.includes('-')) {
        arr = spliTime[0].split("-");
      }
      if (date.includes('/')) {
        return spliTime
      }
      
      if (spliTime[1]) {
        newDate = `${arr[2]}-${arr[1]}-${arr[0]} ${spliTime[1]}`;
      }
      else {
        newDate = `${arr[2]}-${arr[1]}-${arr[0]}`;
      }

      if (arr.length === 0) return date;

      return newDate
    }
    if (date == undefined) return newDate = 'Không có thông tin'
  }
  back() {
    // this.BasicService.backToPreviousPage('/digitized-records');
    let queryParamsExtends = {
      departmentID: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      docPage: this.docPage
    };
    this.routerService.navigate(["/digitized-records"], {
      queryParams: queryParamsExtends,
    });
  }
  // viewFile(row) {
  //   this.modal.open(row);
  // }
  create() {
    this.routerService.navigate(["/digitized-records/create"], { 
        queryParams: {
          departmentCode: this.rowDepartmentCode,
          admstrProcedSectorCode: this.rowAdmstrProcedSectorCode,
          businessCode: this.businessCode,
        }
    });
  }
  edit(row) {
    this.routerService.navigate(['/digitized-records/edit', row.id])
  }
  delete(row) {
    this.confirmModal.open(row.id)
  }
  deleteData(id) {
    this.service.delete(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(result.message);
        this.listData = this.listData.filter(item => item.id !== id);
        this.dataTableFilter = this.listData;
        this.confirmModal.close();
        this.loadData();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  download(row) {
    saveAs(row.fileURL, row.fileName);
  }
  async viewFile(row) {
    await this.http.get(row.fileURL, {
      responseType: 'blob',
    }).subscribe(response => {
      const file = new Blob([response], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL, '_blank');
    }, error => {
      this.toast.error(error.message);
    })
  }
}

