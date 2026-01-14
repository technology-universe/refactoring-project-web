import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { TranslateService } from "@ngx-translate/core";
import { ConfirmModalComponent } from "@reused/confirm-modal/confirm-modal.component";
import { LayerListModel } from "@shared/models/layerlist.model";
import { NotifyModalComponent } from "@reused/notify-modal/notify-modal.component";
import { ExtendedManagementService } from "../../shared/services/extended-management.service";
import { ExtendedDataService } from "../../shared/services/extended-data.service";
import { ToastrService } from "ngx-toastr";
import { AuthService } from "@app/core/services/auth/auth.service";
import { Basic } from "@core/lib/basic";
import { ApiReturnModel } from "@shared/models/global.model";
import { PermissionType } from "@core/services/permission/enums/permission.enum";
import { UserPermissionService } from "@core/services/permission/services/user-permission.service";
import { BasicService } from "@app/core/services/basic/basic.service";
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { environment } from "@env/environment";

@Component({
  selector: "app-cleaner-prod",
  templateUrl: "./cleaner-prod.component.html",
  styleUrls: ["./cleaner-prod.component.scss"],
})
export class CleanerProdComponent implements OnInit {
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  @ViewChild("selectboxYearListId") _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild("selectboxEvaluationTypeId") _selectboxEvalType: SelectboxWSearchComponent;
  @ViewChild("selectboxDataLayerId") _selectboxDataLayer: SelectboxWSearchComponent;

  constructor(
    private router: Router,
    private extMgntService: ExtendedManagementService,
    public authService: AuthService,
    private toast: ToastrService,
    private translate: TranslateService,
    private userPermService: UserPermissionService,
    private extendedDataService: ExtendedDataService,
    public basicService: BasicService,
    public layerListService: LayerListService
  ) {}

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  // filter
  selectedYear: any;
  yearsList: any[] = [];
  selectedEvalType: any;
  listEvalType: any[] = [];
  selectedDataLayer: any;
  listDataLayers: any[] = [];

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  public extendedCode: string = "CleanerProdEnt";
  public layerSubCode: string = "";
  public code: string = "";

  public page: number = 1;
  public pageSize: number = 10;
  public numItem: number = 0;
  public sort: string = "asc";
  public sortBy: string = "code";
  public searchKey: string = "";
  public listData: any = [];
  public currentLayer: LayerListModel = new LayerListModel();
  environment = environment;

  _permissionViewType: PermissionType = PermissionType.view;
  _permissionUpdateType: PermissionType = PermissionType.update;
  _permissionCreateType: PermissionType = PermissionType.create;
  _permissionDeleteType: PermissionType = PermissionType.delete;

  ngOnInit(): void {
    this.loadYearsData();
    this.loadObjClassData();
    this.loadEvaluationTypeCodeData();
    this.loadListDataLayers();
  }

  ngAfterViewInit(): void {
    this._selectboxYearList.selectedRow(this.yearsList[0]);
    this._selectboxEvalType.selectedRow(this.listEvalType[0]);
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  loadYearsData() {
    this.yearsList = this.basicService.getYearsList(true);
  }

  loadEvaluationTypeCodeData() {
    this.listEvalType = [
      { id: "all", name: "Tất cả đánh giá" },
      { id: "OVERALL", name: "Đánh giá tổng thể"},
      { id: "QUICK", name: "Đánh giá nhanh"}
    ];
  }

  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  changePage($event) {
    this.page = $event as number;
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  onChangeYear($event) {
    this.selectedYear = $event;
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  onSelectEvaluationType($event) {
    this.selectedEvalType = $event;
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  onSelectDataLayer($event) {
    this.selectedDataLayer = $event;
    this.loadData(this.extendedCode, this.layerSubCode, this.searchKey, "");
  }

  loadListDataLayers() {
    this.layerListService.getListByFuncCode("FMITDA", "asc", "name", "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listDataLayers = result.data as LayerListModel[];
        this.listDataLayers.unshift({ id: "all", name: "Tất cả Doanh nghiệp/Cơ sở"});

        this._selectboxDataLayer.selectedRow(this.listDataLayers[0]);
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  create() {
    this.router.navigate([`data-management/extended/${this.extendedCode}/create`]);
  }

  detail(code: string, id: string = "") {
    this.router.navigate(
      [`data-management/extended/${this.extendedCode}/detail/${code}`],
      { queryParams: { id: id } }
    );
  }

  update(id: string) {
    this.router.navigate([
      `data-management/extended/${this.extendedCode}/update/${id}`,
    ]);
  }

  delete(id: string) {
    this.title = "extended-management-delete-title";
    this.subTitle = "extended-management-delete-confirm";
    this.modalType = "delete";
    this.deleteModal.open(id);
  }

  submit(event) {
    this.deleteModal.close();
    this.extMgntService
      .deleteData(this.extendedCode, this.layerSubCode, event)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.toast.success(this.translate.instant("mail-delete_success"));
            this.loadData(
              this.extendedCode,
              this.layerSubCode,
              this.searchKey,
              ""
            );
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

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  back() {
    this.router.navigate(["data-management/extended"]);
  }

  viewMap(code: string) {
    this.router.navigate(
      [`data-management/extended/map-viewer`, this.extendedCode, code],
      { queryParams: { returnPage: this.page, returnSearch: this.searchKey } }
    );
  }

  loadData(layerCode: string, layerSubCode: string, searchKey: string, code: string ) {
    let urlParams = "";
    urlParams += (this.selectedEvalType && this.selectedEvalType.id !== "all") ? `&evaluationTypeCode=${this.selectedEvalType.id}`: ``;
    urlParams += (this.selectedYear && this.selectedYear.id !== "all") ? `&year=${this.selectedYear.id}`: ``;
    urlParams += (this.selectedDataLayer && this.selectedDataLayer.id !== "all") ? `&objclassCode=${this.selectedDataLayer.data.code}`: ``;

    this.extMgntService.getListEnterprisesGroupCode(layerCode, layerSubCode, searchKey, code, urlParams)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.listData = result.data;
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

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this.userPermService.checkPermission(objClass, type);
  }

  loadObjClassData() {
    this.extendedDataService
      .getExtendedObjClassByCode(this.extendedCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.currentLayer = result.data[0] as LayerListModel;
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
}
