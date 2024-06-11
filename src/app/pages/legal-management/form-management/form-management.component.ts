import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { ExtendedManagementService } from '@app/pages/maps/extended/shared/services/extended-management.service';
import { ExtendedDataService } from '@app/pages/maps/extended/shared/services/extended-data.service';
import { ToastrService } from 'ngx-toastr';
import { Basic } from '@core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ApiReturnModel, ChangeURLModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';
import {
  LayerFieldsModel,
  LayerListModel,
} from '@shared/models/layerlist.model';
import { PermissionType } from '@core/services/permission/enums/permission.enum';
import { UserPermissionService } from '@core/services/permission/services/user-permission.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { LegalService } from '@app/core/services/legal/legal.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-form-management',
  templateUrl: './form-management.component.html',
  styleUrls: ['./form-management.component.scss'],
})
export class FormManagementComponent implements OnInit {
  //#region Input, Output

  @Input() itemTemplate: TemplateRef<any>;
  @Input() currBaseStepCode: string;
  @Input() prevBaseStepCode: string;
  @Input() currentTab: string = 'unassigned';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };

  objFields: any[] = [];
  objClassCode: string = 'LegislationCorruptionDoc';
  objClassSubCode: string = '';
  assignees: any[] = [];
  listComplainPBDocProcStep: any[] = [];
  totalComplainPBDocProcSteps: number = 0;
  userId: string;
  page: number;
  pageSize: number = 10;
  searchKey: string = '';
  sort: string = 'asc';
  sortBy: string = 'code';

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _routerService: Router,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _legalService: LegalService,
    private _layerListService: LayerListService
  ) {
    this._activatedRoute.queryParams.subscribe((data) => {
      this.page = data.page ? parseInt(data.page) : 1;
      this.searchKey = data.searchKey ? data.searchKey : '';
      this.sort = data.sort ? data.sort : 'asc';
      this.sortBy = data.sortBy ? data.sortBy : 'code';
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getObjField();
  }

  //#endregion

  //#region Event

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData();
    this.changeUrl();
  }

  handleSearch($event) {
    this.page = 1;
    this.searchKey = $event.search_string;
    this._loadData();
    this.changeUrl();
  }

  handleDownload(item) {
    const currentUrl = this._routerService.url?.split('?')?.[0];
    const complainPBDocProcStepId = item?.id;
    const complainLetterId = item?.complainLetter?.id;
    this._routerService.navigate(
      [
        currentUrl,
        'document-management',
        complainPBDocProcStepId,
        complainLetterId,
      ],
      {
        queryParams: {
          isAssigned: this.currentTab !== 'unassigned',
        },
      }
    );
  }

  handleGoToEditPage(item) {}

  handleGoToCreatePage() {}

  //#endregion

  //#region Data

  private _getObjField() {
    this._layerListService
      .getLayerFields(this.objClassCode, this.objClassSubCode)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this._loadData();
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

  private _loadData() {
    this.userId = CacheAll.getCookie(CacheConst.USER_ID);
    this._legalService
      .getListPagingLegislationCorruptionDoc(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        this.searchKey,
        {
          isLatest: true,
          currBaseStepCode: this.currBaseStepCode,
          prevBaseStepCode: this.prevBaseStepCode,
          assigneeId: this.userId,
        }
      )
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data;
            this.changeUrl();
            if (data.content) this.listComplainPBDocProcStep = data.content;
            this.totalComplainPBDocProcSteps = data.totalElements;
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

  private _create(data) {
    this._legalService.createLegislationCorruptionDoc(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          if (result.data.totalElements == 1) {
            this._toastrService.success(result.data.data[0].message);
          } else this._toastrService.success(result.message);
          this._loadData();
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

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  changeUrl() {
    this._basicService.setParamsURL({
      page: this.page,
      sort: this.sort,
      sortBy: this.sortBy,
      searchKey: this.searchKey,
    });
  }

  refresh() {
    this._loadData();
  }

  filterObjFields() {
    return Basic.filterObjFields(this.objFields, ObjectFieldShowType.List);
  }

  getStyle(styleUI) {
    const style = JSON.parse(styleUI);
    return style;
  }

  isNumberField(objField) {
    return Basic.isNumberField(objField);
  }

  //#endregion
}
