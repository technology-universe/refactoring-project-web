import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import {
  ApiReturnModel,
  ListPagingModel,
} from '@app/shared/models/global.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Basic } from '@app/core/lib/basic';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { ViolationInspectionTeamService } from '../shared/services/voilation-inspectionteam.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-inspectionteam-inspect',
  templateUrl: './inspectionteam-inspect.component.html',
  styleUrls: ['./inspectionteam-inspect.component.scss'],
})
export class InspectionteamInspectComponent implements OnInit {
  //#region Variables

  // objectField
  objClassCode: string = 'HAV_Violations';
  objClassSubCode: string = '';
  objFields: any[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  //pagination
  listData: any[] = [];
  numOfPage: number = 0;
  page: number = 1;
  pageSize: number = 10;
  //search & sort
  searchKey: string = '';
  sortOrder: string = 'desc';
  sortBy: string = 'createdAt';

  isShowLoading: boolean = false;

  //delete modal
  @ViewChild(ConfirmModalComponent) _deleteModal: ConfirmModalComponent;
  title: string;
  subTitle: string;
  modalType: string;
  //#region

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _activatedRoute: ActivatedRoute,
    private routerService: Router,
    public translate: TranslateService,
    private _violationInspectionTeamService: ViolationInspectionTeamService,
    private _layerListService: LayerListService
  ) {}

  //#region Lifecycle Hook
  ngOnInit(): void {
    this._getObjField();
  }
  //#endregion

  //#region  Event
  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;

            this._getListPagingViolation();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _getListPagingViolation() {
    this._violationInspectionTeamService
      .getListPagingViolationInspectionTeam(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sortOrder,
        this.searchKey
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            const data = result.data as ListPagingModel;
            this.listData = data.content;
            this.numOfPage = data.totalElements;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.changeUrl();
        }
      );
  }

  changePage($event) {
    this.page = $event as number;
    this._getListPagingViolation();
  }
  search($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._getListPagingViolation();
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sortOrder,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  create() {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/create`],
      { queryParams: {} }
    );
  }

  delete(data: any) {
    this.title = 'global_delete_title';
    this.subTitle = 'global_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(data.id);
  }

  submitDelete(data) {
    this._violationInspectionTeamService
      .deletevViolationInpectionTeam(data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this._toastrService.success(
              this.translate.instant('global_delete_success')
            );
            this._getListPagingViolation();
            this._deleteModal.close();
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  edit(data: any) {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/update`, data.id],
      { queryParams: {} }
    );
  }

  detail(id: string) {
    this.routerService.navigate(
      [`violation-management/inspectionteam-inspect/detail`, id],
      { queryParams: {} }
    );
  }

  //#endregion

  //#region Data

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel();
    for (let field of this.objFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  filterObjFields() {
    const desiredFields = [
      'MakingRecordPlace',
      'MakingRecordReason',
      'Organization',
      'Person',
      'Participants',
      'Behavior',
      'HandOverDate',
      'DataSource',
    ];
    const result = this.objFields.filter((objField) =>
      desiredFields.includes(objField.code)
    );
    return result;
  }

  formatDateTime(dateTimeStr: string): string {
    const date = new Date(dateTimeStr);
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  }
  //#endregion
}
