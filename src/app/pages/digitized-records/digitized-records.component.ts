import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthService } from "@app/core/services/auth/auth.service";
import { BasicService } from "@app/core/services/basic/basic.service";
import {
  ApiReturnModel,
  ChangeURLModel,
  ListPagingModel,
} from "@app/shared/models/global.model";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { EditDigitizedRecordsComponent } from "./edit-digitized-records/edit-digitized-records.component";
import { ViewRecordComponent } from "./reused/view-record/view-record.component";
import { DataOld, department } from "./share/modal/model";
import { ServiceDigitizedRecordsService } from "./share/service/service-digitized-records.service";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";
import { LayerListModel } from '@shared/models/layerlist.model';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { Basic } from "@app/core/lib/basic";

@Component({
  selector: "app-digitized-records",
  templateUrl: "./digitized-records.component.html",
  styleUrls: ["./digitized-records.component.scss"],
})
export class DigitizedRecordsComponent implements OnInit {
  type: string;
  department: department[] = [];
  admstrProcedSector: any[] = [];
  totalDocs: number = 0;
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  departmentID: string = "";
  departmentCode: string = "";
  queryParam: string;
  sort: string = "asc";
  sortBy: string = "id";
  typeCode: string = "";
  searchInput: string = "";
  admsProcedSectorCode: string = "";
  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  title: string = "global_delete_title";
  subTitle: string = "global_delete_subtitle";
  @ViewChild(ViewRecordComponent) modal: ViewRecordComponent;
  @ViewChild(EditDigitizedRecordsComponent)
  modalEdit: EditDigitizedRecordsComponent;
  @ViewChild(ConfirmModalComponent) confirmModal: ConfirmModalComponent;
  // @ViewChild('departmentSelectboxId') _selectboxDepartment: SelectboxWSearchComponent;
  // @ViewChild('fieldSelectboxId') _selectboxField: SelectboxWSearchComponent;

  listData: DataOld[] = [];
  dataTableFilter: DataOld[] = [];
  dataTable: DataOld[] = [];
  //#region combobox list layer
  listLayers: LayerListModel[] = [];
  _permissionViewType: PermissionType = PermissionType.view;

  layerId:string = '';
  layerCode:string = '';
  //#endregion

  constructor(
    private userPermService: UserPermissionService,
    private layerListService:LayerListService,
    public authService: AuthService,
    public toast: ToastrService,
    private service: ServiceDigitizedRecordsService,
    public translate: TranslateService,
    public routerService: Router,
    public activatedRoute: ActivatedRoute,
    public BasicService: BasicService,
    public router: ActivatedRoute
  ) {
    this.activatedRoute.queryParams.subscribe((data) => {
      this.page = data.docPage ? parseInt(data.docPage) : 1;
      // this.searchKey = data.searchKey ? data.searchKey : "";
      this.sort = data.sortOrder ? data.sortOrder : "asc";
      this.sortBy = data.sortBy ? data.sortBy : "id";

      if (!this.departmentID) {
        this.departmentID = data.departmentCode
          ? data.departmentCode
          : "";
        this.departmentCode = data.departmentCode ? data.departmentCode : "";
      }
      this.admsProcedSectorCode = data.admsProcedSectorCode
        ? data.admsProcedSectorCode
        : "";
        
      // if (this.searchKey) {
      //   this.searchInput = decodeURIComponent(this.searchKey)
      // }
      // test
      if (data.departmentID) {
        this.departmentID = data.departmentID;
      }
      if (data.admsProcedSectorCode) {
        this.admsProcedSectorCode = data.admsProcedSectorCode;
      }
      this.changeUrl();
    });
  }

  ngOnInit(): void {
    // this.getListDepartment();
    this.loadLayerList();
    // this.getAdmstrProcedSector();
    
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData();
  }
  //#region combobox list layer
  checkPermission(objClass: LayerListModel, type: PermissionType){
    return this.userPermService.checkPermission(objClass, type)
  }
  loadLayerList(){
    this.layerListService.getListByFuncCode("FMITDA, FMITDA+", "asc", "name", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listLayers = result.data as LayerListModel[];
        for (let layer of this.listLayers) {
          if (!this.checkPermission(layer, this._permissionViewType)) this.listLayers = Basic.removeData(this.listLayers, layer);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

  }

  onChangeLayerSearchbox($event:any) {
    this.layerId = $event.id;
    this.layerCode = $event.data.code;
    // this._selectboxField.refresh();
    // this.getAdmstrProcedSector();
    this.loadData();
  }

  //#endregion
  // getListDepartment() {
  //   this.service.getListDepartment().subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         let newArr = result.data;
  //         let dataNull = {
  //           name: "--- Chọn phòng ban ---",
  //           code: "",
  //         };
  //         newArr.unshift(dataNull);
  //         this.department = newArr;

  //         if (this.departmentID) {
  //           for (let i = 0; i < this.department.length; i++) {
  //             if (this.department[i].code === this.departmentID) {
  //               this._selectboxDepartment.selectedRow(this.department[i]);
  //             }
  //           }
  //         } else {
  //           this._selectboxDepartment.selectedRow(this.department[0]);
  //         }
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }
  onChangeAdmsProcedSector(e) {
    this.admsProcedSectorCode = e.target.value;
    this.loadData();
  }
  onChangeAdmsProcedSectorSearchbox(e) {
    this.admsProcedSectorCode = e.data.code;
    this.loadData();
  }
  onChangeDepartment(e) {
    this.departmentID = e.target.value;
    this.loadData();
  }


  // getAdmstrProcedSector() {
  //   this.service.getAdmstrProcedSectorByDeparmentCode(this.departmentCode).subscribe(
  //     (rs) => {
  //       let result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         let newArr = result.data;
  //         let dataNull = {
  //           name: "--- Lĩnh vực ---",
  //           code: "",
  //         };
  //         newArr.unshift(dataNull);
  //         this.admstrProcedSector = newArr;
          
  //         if (this.admsProcedSectorCode) {
  //           for (let i = 0; i < this.admstrProcedSector.length; i++) {
  //             if (this.admstrProcedSector[i].code === this.admsProcedSectorCode) {
  //               this._selectboxField.selectedRow(this.admstrProcedSector[i]);
  //             }
  //           }
  //         } else {
  //           this._selectboxField.selectedRow(this.admstrProcedSector[0]);
  //         }
  //       } else {
  //         if (!this.authService.checkInvalidResponse(result))
  //           this.toast.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this.toast.error(error.message);
  //     }
  //   );
  // }

  loadData() {
    this.service
      .getData(
        this.page,
        this.sortBy,
        this.sort,
        this.searchKey,
        this.departmentID,
        this.typeCode,
        this.admsProcedSectorCode
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.changeUrl();
            if (data.content) {
              this.listData = data.content as DataOld[];
            }
            this.totalDocs = data.totalElements;
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadDataNotPag() {
    if (this.departmentID == "") return;
    this.service.getDataNotPag(this.departmentID).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let data = result.data;
          this.checkData(data);
          this.changeUrl();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  checkData(data) {
    let dataFilter = data.filter((res) => {
      if (res.businessCode && res.businessName) {
        return res;
      }
    });
    this.listData = dataFilter;
    this.totalDocs = this.listData.length;
    this.dataTableFilter = dataFilter;
  }

  changePage(e) {
    this.page = e as number;
    this.loadData();
  }

  changeUrl() {
    // let currentUrl = window.location.pathname;

    // let data = [
    //   {
    //     key: "docPage",
    //     value: this.page,
    //   },
    //   {
    //     key: "sortOrder",
    //     value: this.sort,
    //   },
    //   {
    //     key: "sortBy",
    //     value: this.sortBy,
    //   },
    //   // {
    //   //   key: "searchKey",
    //   //   value: this.searchKey
    //   // },
    //   {
    //     key: "departmentCode",
    //     value: this.departmentID,
    //   },
    //   {
    //     key: "admstrProcedSectorCode",
    //     value: this.admsProcedSectorCode,
    //   },
    //   {
    //     key: "typeCode",
    //     value: "ent",
    //   },
    // ] as ChangeURLModel[];
    // this.BasicService.replaceUrlParams(currentUrl, data);

    this.BasicService.setParamsURL({
      docPage: this.page,
      sortOrder: this.sort,
      sortBy: this.sortBy,
      departmentCode: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      admstrProcedSectorCode: this.admsProcedSectorCode,
      typeCode: "ent"
    });
  }
  viewFile(row) {
    this.modal.open(row);
  }
  edit(row) {
    this.routerService.navigate(["/digitized-records/edit", row.id]);
  }
  delete(row) {
    this.confirmModal.open(row.id);
  }
  deleteData(id) {
    this.service.delete(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(result.message);
          this.confirmModal.close();
          this.loadData();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }
  create() {
    this.routerService.navigate(["/digitized-records/create"], { 
        queryParams: {
          departmentCode: this.departmentCode,
          admstrProcedSectorCode: this.admsProcedSectorCode
        }
    });
  }

  selectAllCompany() {
    let queryParamsExtends = {
      page: 1,
      docPage: this.page,
      searchKey: "",
      sortOrder: "asc",
      sortBy: "id",
      businessCode: "",
      typeCode: "file",
      objClassCode: "",
      departmentID: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      rowDepartmentCode: this.departmentCode ?? "",
      rowAdmstrProcedSectorCode: this.admsProcedSectorCode ?? ""
    };
    this.routerService.navigate(["/digitized-records/detail"], {
      queryParams: queryParamsExtends,
    });
  }

  selectCompany(row) {
    let queryParamsExtends = {
      page: 1,
      docPage: this.page,
      searchKey: "",
      sortOrder: "asc",
      sortBy: "id",
      businessCode: row.businessCode.trim(),
      typeCode: "file",
      objClassCode: (row?.objClass?.code) ? row.objClass.code : "",
      departmentID: this.departmentID,
      admsProcedSectorCode: this.admsProcedSectorCode,
      rowDepartmentCode: (row?.department?.code) ? row.department.code : "",
      rowAdmstrProcedSectorCode: (row?.admstrProcedSector?.code) ? row.admstrProcedSector.code : ""
    };
    if (row?.objClass?.subCode) queryParamsExtends["objClassSubCode"] = row.objClass.subCode;
    this.routerService.navigate(["/digitized-records/detail"], {
      queryParams: queryParamsExtends,
    });
  }
}
