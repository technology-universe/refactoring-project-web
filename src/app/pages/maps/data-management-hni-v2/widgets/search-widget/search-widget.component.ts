import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  LayerListModel,
  LayerFieldsModel,
  LayerGroupModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { SearchWidgetConfig } from './search-widget.config';
import { AuthService } from '@core/services/auth/auth.service';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';
import { UserPermissionService } from '@app/core/services/permission/services/user-permission.service';
import { PermissionType } from '@app/core/services/permission/enums/permission.enum';
import { DecimalPipe } from '@angular/common';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { Subscription } from 'rxjs';
import { PopupFilterComponent } from './popup-filter/popup-filter.component';
import { BasicService } from '@app/core/services/basic/basic.service';
import { DynamicByAreaService } from '@app/core/services/dynamic/dynamic-by-area.service';
import { FuncModuleCode } from '@app/shared/enums/func-module-code.enum';
import { ModelType } from '@app/shared/enums/model-type.enum';
import { SelectboxWSearchLayerComponent } from '@app/reused/selectbox-w-search-layer/selectbox-w-search-layer.component';
import { PopupSize } from '../../shared/configs/popup-size.config';
import { ObjTypeModel } from '@app/shared/models/main.model';
import { PopupLogRightComponent } from './popup-log-right/popup-log-right.component';
import { LogService } from '@app/core/services/basic/log.service';
import { PopupService } from '../../shared/services/popup.service';
import { getUserFeature } from '@app/core/utils/user-params.util';
import { ApproveStatusEnum } from '@app/shared/enums/approve-status.enum';
import { BusinessEntityService } from '@app/core/services/main/business-entity.service';
import { ConfirmationService } from 'primeng/api';
import { FieldsService } from '@app/core/services/fields/fields.service';

@Component({
  selector: 'search-widget',
  templateUrl: './search-widget.component.html',
  styleUrls: ['./search-widget.component.scss'],
  providers: [DecimalPipe, ConfirmationService],
})
export class SearchWidgetComponent implements OnInit {
  //#region Input, Output

  @ViewChild(PopupFilterComponent) _popupFilter: PopupFilterComponent;
  @ViewChild(SelectboxWSearchLayerComponent)
  selectboxWSearchLayerComponent: SelectboxWSearchLayerComponent;
  @ViewChild(PopupLogRightComponent) _popupLog: PopupLogRightComponent;

  @Input() set inputCurrentRole(value: string) {
    this._currentRole = value;
  }

  @Input() set inputListLayers(value: LayerListModel[]) {
    this.listLayers = value?.filter((layer) =>
      this.checkPermission(layer, this._permissionType)
    );
  }

  @Input() set layerGroupData(value: LayerGroupModel[]) {
    this._layerGroupData = value?.map((group) => {
      const validChildren = group.children.filter((layer) =>
        this.checkPermission(layer, this._permissionType)
      );
      return { ...group, children: validChildren };
    });
  }
  get layerGroupData() {
    return this._layerGroupData;
  }

  @Input() set inputSelectedLayerFields(value: LayerFieldsModel[]) {
    if (!value) return;
    this.selectedLayerFields = this.filterNotShowingFields(
      value,
      SearchWidgetConfig.notShowingFields
    );
    if (this._currentRole === 'LGSP') {
      this.selectedLayerFields = this.filterNotSharingFields(
        this.selectedLayerFields
      );
    }
    this.showingLayerFields = this.selectedLayerFields;
    // this.showingLayerFields = !this._basicService.isActiveForDynamic()
    //   ? this.selectedLayerFields.map((field) => {
    //       field.code = field.code?.toLowerFirstLetter();
    //       return field;
    //     })
    //   : this.selectedLayerFields.filter((field) => field?.['enabled']);
  }
  @Input() listFieldType: ObjTypeModel[] = [];

  @Output() onClose = new EventEmitter<any>();
  @Output() onSearch = new EventEmitter<any>();
  @Output() onSelectLayer = new EventEmitter<object>();
  @Output() onClickSearchRow = new EventEmitter<object>();
  @Output() onDrawSearch = new EventEmitter<object>();
  @Output() onRefreshDrawSearch = new EventEmitter<object>();
  @Output() onClearDrawSearch = new EventEmitter<object>();
  @Output() onExportDataDrawSearchToExcel = new EventEmitter<object>();
  @Output() onExportDataAttributeSearchToExcel = new EventEmitter<object>();
  @Output() onMoveToCoordinates = new EventEmitter<object>();
  @Output() onClosePopupLog = new EventEmitter<object>();

  // @ViewChild(SelectboxWSearchComponent)
  // selectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild(SearchboxComponent) searchboxComponent: SearchboxComponent;

  //#endregion

  //#region Constant

  private readonly _FUNC_MODULE_CODE = FuncModuleCode.FMITDA;
  readonly POPUP_SIZE = PopupSize;
  readonly ApproveStatusEnum = ApproveStatusEnum;

  //#endregion

  //#region Variable

  private _currentRole: string;
  private _permissionType: PermissionType = PermissionType.view;
  private onChangeGISValueSubjectEvent$: Subscription;
  private _layerGroupData: LayerGroupModel[] = [];

  widgetSize: string = 'md';

  scrollbarBody: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  isHiddenSearchWidget: boolean = true;
  isSearchAttributes: boolean = true;

  page: number = 1;
  pageSize: number = 10;
  sort: string = 'asc';
  sortBy: string = 'objectId';

  listLayers: LayerListModel[] = [];
  selectedLayer: LayerListModel;
  selectedLayerFields: LayerFieldsModel[];
  showingLayerFields: LayerFieldsModel[];
  showingResults: any = [];
  allResults: number = 0;

  isSearching: boolean = false;
  searchKey: string = '';
  listCriterion: any;
  selectboxTitle: string = 'search-widget-selectbox_title';

  selectedDrawSearchType: string = '';
  shapeTypes = SearchWidgetConfig.shapeTypes;
  radius: number = 5000;

  _popupSize: string = PopupSize.MD;
  _data: any = {};
  _currentLayerFields: LayerFieldsModel[] = [];
  private subscription!: Subscription;

  userFeature = getUserFeature();

  listApproveStatus: any[] = [];
  listSelectedApproveStatus: any[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _userPermService: UserPermissionService,
    private _pubSubService: PubSubService,
    private _toastrService: ToastrService,
    private _authService: AuthService,
    private _decimalPipe: DecimalPipe,
    private _dynamicByAreaService: DynamicByAreaService,
    private _basicService: BasicService,
    private _logService: LogService,
    private popupService: PopupService,
    private _confirmationService: ConfirmationService,
    private _businessEntityService: BusinessEntityService,
    private _fieldsService: FieldsService
  ) {
    this.onChangeGISValueSubjectEvent$ =
      this._pubSubService.onChangeGISValueSubjectEvent.subscribe((data) => {
        if (
          !this.selectedLayer ||
          (data?.code !== this.selectedLayer?.code &&
            data?.subCode !== this.selectedLayer?.subCode)
        )
          return;
        this._loadSearchData();
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadApproveStatusList();
  }

  ngOnDestroy(): void {
    this.onChangeGISValueSubjectEvent$.unsubscribe();
    this.subscription?.unsubscribe();
  }

  //#endregion

  //#region Event

  handleOpenPopupLog($event) {
    this._popupSize = this.POPUP_SIZE.MD;
    this._popupLog?.open(
      this._data.id,
      PopupSize.MD,
      null,
      this._currentLayerFields,
      this.selectedLayer
    );
  }

  handleTogglePopupSize(size: string) {
    this._popupSize = size;
    if (this._popupSize === this.POPUP_SIZE.LG) this._popupLog.close();
  }

  handleChangeTab($event) {
    this.clearAttributesSearch();
    this.handleClearDrawSearch();

    this.selectedLayer = null;
  }

  handleSelectLayer(typeOfSearch, $event) {
    this.clearAttributesSearch();
    this.handleClearDrawSearch();
    this._popupFilter.close();
    this._popupLog.close();

    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    this.isSearchAttributes =
      typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes;

    this.onSelectLayer.emit(this.selectedLayer);
    this._pubSubService.onSelectLayerPub(this.selectedLayer);
  }

  handleRowClick(data) {
    const obj = {
      layer: this.selectedLayer,
      data: data,
    };
    this.onClickSearchRow.emit(obj);
  }

  handleChangePage($event) {
    this.page = $event as number;
    if (this.isSearchAttributes) {
      this._loadSearchData();
    }
  }

  handleKeyUpSearch($event) {
    this.searchKey = $event.search_string;
    this.handleSubmitSearchAttributes();
  }

  handleOpenFilterPopup() {
    if (this._popupFilter.isHiddenPopup)
      this._popupFilter.open(this.widgetSize, this.selectedLayer);
    else this._popupFilter.close();
  }

  handleFilter($event) {
    this.listCriterion = $event;
    this._loadSearchData();
  }

  handleSelectFilter($event) {
    this.listCriterion = $event;
  }

  handleSubmitSearchAttributes() {
    this.page = 1;
    if (this.selectedLayer) this._loadSearchData();
  }

  convertToGMT7(utcDateStr) {
    let date = new Date(utcDateStr);
    date.setHours(date.getHours() + 7);
    return date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  }

  handleSelectDrawSearchType(type: string) {
    this.selectedDrawSearchType = type;
    this.showingResults = [];
    const data = {
      layer: this.selectedLayer,
      shapeType: type,
      radius: this.radius,
    };
    this.onDrawSearch.emit(data);
  }

  handleChangeRadius($event) {
    const data = {
      layer: this.selectedLayer,
      shapeType: this.shapeTypes.changeRadius,
      radius: this.radius,
    };
    this.onDrawSearch.emit(data);
  }

  handleClearDrawSearch() {
    this.selectedDrawSearchType = '';
    this.showingResults = [];
    this.onClearDrawSearch.emit();
  }

  handleRefreshDrawSearch() {
    this.showingResults = [];
    this.onRefreshDrawSearch.emit();
  }

  handleExportDrawSearchDataToExcel() {
    const data = {
      data: this.showingResults,
      layer: this.selectedLayer,
    };

    this.onExportDataDrawSearchToExcel.emit(data);
  }

  handleExportAttributeSearchDataToExcel() {
    const data = {
      searchKey: this.searchKey,
      layer: this.selectedLayer,
    };
    this.onExportDataAttributeSearchToExcel.emit(data);
  }

  handleSelectApproveStatusCode($event) {
    this.page = 1;
    this._loadSearchData();
  }

  handleSendForApproval($event: Event, rs: any) {
    $event.stopPropagation();
    this._confirmationService.confirm({
      target: $event.target,
      message: 'Bạn có chắc chắn trình duyệt thông tin này không?',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Đồng ý',
      rejectLabel: 'Hủy',
      accept: () => {
        this._updateStatus({
          linkDataIds: [rs.id],
          status: this.listApproveStatus.find(
            (status) => status.code === ApproveStatusEnum.Pending.toString()
          ),
        });
      },
    });
  }

  handleSendAllForApproval($event: Event) {
    $event.stopPropagation();
    this._confirmationService.confirm({
      target: $event.target,
      message: 'Bạn có chắc chắn trình duyệt tất cả không?',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Đồng ý',
      rejectLabel: 'Hủy',
      accept: () => {
        this._updateStatusAll({
          status: this.listApproveStatus.find(
            (status) => status.code === ApproveStatusEnum.Pending.toString()
          ),
        });
      },
    });
  }

  //#endregion

  //#region Data

  private _loadSearchData() {
    const objClassCode = this.selectedLayer?.code ?? '';
    const objClassSubCode = this.selectedLayer?.subCode ?? '';
    const modelType = this.selectedLayer?.type;

    if (!objClassCode) return;

    this.isSearching = true;
    this._dynamicByAreaService
      .getListPagingObject(
        this.page,
        this.pageSize,
        this.sortBy,
        this.sort,
        objClassCode,
        objClassSubCode,
        this._FUNC_MODULE_CODE,
        this.searchKey,
        modelType,
        {
          ...this.listCriterion,
          approveStatusCodes: this.listSelectedApproveStatus
            .map((status) => status.code)
            .join(','),
        }
      )
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          const data = result.data as ListPagingModel;

          this.showingResults = [];

          if (result.code == 0) {
            this.allResults = data.totalElements;
            this.showingResults = data.content;
            // if (data.content?.length) {
            //   for (const item of data.content) {
            //     const obj = this.resultDataProcessing(item);
            //     this.showingResults.push(obj);
            //   }
            // }

            const layer = this.selectedLayer?.vectorImageLayer;
            this.onSearch.emit(layer);
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.isSearching = false;
        }
      );
  }

  private _loadApproveStatusList() {
    this._fieldsService
      .getStatusOfReportTemplate('DataApprovalStatus')
      .subscribe((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.listApproveStatus = result.data as any[];
          this.listSelectedApproveStatus = result.data as any[];
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      });
  }

  private _updateStatus(data: any) {
    this._businessEntityService
      .updateBaseEntApproveDataVariationByOperator(data)
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(result.message);
            this._loadSearchData();
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  private _updateStatusAll(data: any) {
    this._businessEntityService
      .updateBaseEntApproveDataVariationAllByOperator(data, {
        objClassCode: this.selectedLayer.code,
      })
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code === 0) {
            this._toastrService.success(result.message);
            this._loadSearchData();
          } else if (!this._authService.checkInvalidResponse(result)) {
            this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        }
      );
  }

  checkPermission(objClass: LayerListModel, type: PermissionType) {
    return this._userPermService.checkPermissionForMap(objClass, type);
  }

  //#endregion

  //#region Method

  open() {
    this.isHiddenSearchWidget = false;
    this.popupService.openPopup('search-widget');
    this.widgetSize = 'md';
    this.selectboxWSearchLayerComponent?.refresh();
  }

  close() {
    this.isHiddenSearchWidget = true;
    this.selectedLayer = null;
    this.clearAttributesSearch();
    this.handleClearDrawSearch();
    this._popupFilter.close();
    this._popupLog.close();
    this.selectboxWSearchLayerComponent?.refresh();
    this.onClose.emit();
  }

  toggleWidgetSize(size: string) {
    this.widgetSize = size;
  }

  originalOrder() {
    return 0;
  }

  clearAttributesSearch() {
    if (this.searchboxComponent) this.searchboxComponent.refresh();

    this.searchKey = '';
    this.showingResults = [];
    this.allResults = 0;
  }

  showDataDrawSearch(data) {
    this.showingResults = data;
    // this.showingResults = [];
    // for (const item of data) {
    //   const obj = this.resultDataProcessing(item);
    //   this.showingResults.push(obj);
    // }
    this.isSearching = false;
  }

  resultDataProcessing(item) {
    let obj = {};
    for (let field of this.selectedLayerFields) {
      let code =
        this.selectedLayer.type === ModelType.Dynamic
          ? field.code
          : Basic.lowercaseFirstLetter(field.code);
      let value = '';
      if (item[code]) {
        if (typeof item[code] === 'object' && code === 'shape')
          value = item[code];
        else if (typeof item[code] === 'object' && item[code].name)
          value = item[code].name;
        else if (typeof item[code] === 'object' && item[code].length === 0)
          value = 'global_false';
        else if (typeof item[code] === 'object' && item[code].length > 0)
          value = 'global_true';
        else if (
          typeof item[code] === 'string' ||
          typeof item[code] === 'number'
        )
          value = item[code]?.toString();

        if (['int', 'long', 'float', 'double'].includes(field.dataType))
          value = this._decimalPipe.transform(item[code], '1.0-10');
      } else {
        value = 'global_no-infor';
      }
      obj[code] = {
        name: field.name,
        value: value,
      };
    }
    return obj;
  }

  filterNotShowingFields(
    fields: LayerFieldsModel[],
    notShowingFields: string[]
  ): LayerFieldsModel[] {
    const result = fields.filter(
      (field) =>
        field?.[ObjectFieldShowType.List] === undefined ||
        field?.[ObjectFieldShowType.List] === 1
    );
    return result;
  }

  filterNotSharingFields(fields: LayerFieldsModel[]): LayerFieldsModel[] {
    const result = fields.filter((field) => field.allowShare === 1);
    return result;
  }

  isActiveForVTU() {
    return this._basicService.isActiveForVTU();
  }

  getGeoCoordinate(value) {
    const geoValue =
      value?.type ??
      this._basicService.getDynamicArrayGeoValue(value)?.join(', ');
    return geoValue;
  }

  refreshDataSearch() {
    this._loadSearchData();
  }

  //#endregion
}
