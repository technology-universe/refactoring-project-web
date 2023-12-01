import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
  Input,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PubSubService } from '@core/services/pub-sub/pub-sub.service';
import {
  LayerListModel,
  LayerFieldsModel,
} from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { SelectboxWSearchComponent } from '@reused/selectbox-w-search/selectbox-w-search.component';
import { SearchService } from '../../shared/services/search.service';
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

@Component({
  selector: 'search-widget',
  templateUrl: './search-widget.component.html',
  styleUrls: ['./search-widget.component.scss'],
  providers: [DecimalPipe],
})
export class SearchWidgetComponent implements OnInit {
  //#region Input, Output
  
  @ViewChild(PopupFilterComponent) _popupFilter: PopupFilterComponent;

  @Input() set inputCurrentRole(value: string) {
    this._currentRole = value;
  }

  @Input() set inputListLayers(value: LayerListModel[]) {
    this.listLayers = value;
    this.listLayers.forEach(async (layer) => {
      if (!(await this.checkPermission(layer, this._permissionType)))
        this.listLayers = Basic.removeObj(this.listLayers, layer);
    });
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
  }

  @Output() onClose = new EventEmitter<any>();
  @Output() onSelectLayer = new EventEmitter<object>();
  @Output() onClickSearchRow = new EventEmitter<object>();
  @Output() onDrawSearch = new EventEmitter<object>();
  @Output() onRefreshDrawSearch = new EventEmitter<object>();
  @Output() onClearDrawSearch = new EventEmitter<object>();
  @Output() onExportDataDrawSearchToExcel = new EventEmitter<object>();
  @Output() onExportDataAttributeSearchToExcel = new EventEmitter<object>();

  @ViewChild(SelectboxWSearchComponent)
  selectboxWSearchComponent: SelectboxWSearchComponent;
  @ViewChild(SearchboxComponent) searchboxComponent: SearchboxComponent;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _currentRole: string;
  private _permissionType: PermissionType = PermissionType.view;
  private onChangeGISValueSubjectEvent$: Subscription;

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
  showingResults: any = [];
  allResults: number = 0;

  isSearching: boolean = false;
  searchKey: string = '';
  listCriterion: any;
  selectboxTitle: string = 'search-widget-selectbox_title';

  selectedDrawSearchType: string = '';
  shapeTypes = SearchWidgetConfig.shapeTypes;
  radius: number = 5000;

  //#endregion

  //#region Constructor

  constructor(
    public translate: TranslateService,
    private userPermService: UserPermissionService,
    private pubSubService: PubSubService,
    private searchService: SearchService,
    private toast: ToastrService,
    private authService: AuthService,
    private basicService: BasicService,
    private decimalPipe: DecimalPipe
  ) {
    this.onChangeGISValueSubjectEvent$ =
      this.pubSubService.onChangeGISValueSubjectEvent.subscribe((data) => {
        if (
          !this.selectedLayer ||
          (data?.code !== this.selectedLayer?.code &&
            data?.subCode !== this.selectedLayer?.subCode)
        )
          return;
        this.loadSearchData(
          this.selectedLayer.code,
          this.selectedLayer.subCode,
          this.page,
          this.sort,
          this.sortBy,
          this.searchKey
        );
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.onChangeGISValueSubjectEvent$.unsubscribe();
  }

  //#endregion

  //#region Event

  handleChangeTab($event) {
    this.clearAttributesSearch();
    this.handleClearDrawSearch();

    this.selectedLayer = null;
  }

  handleSelectLayer(typeOfSearch, $event) {
    this.clearAttributesSearch();
    this.handleClearDrawSearch();
    this._popupFilter.close();

    this.page = 1;
    this.selectedLayer = $event.data as LayerListModel;
    this.isSearchAttributes =
      typeOfSearch === SearchWidgetConfig.typeOfSearch.attributes;

    this.onSelectLayer.emit(this.selectedLayer);
    this.pubSubService.onSelectLayerPub(this.selectedLayer);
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
      this.loadSearchData(
        this.selectedLayer.code,
        this.selectedLayer.subCode,
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey
      );
    }
  }

  handleKeyUpSearch($event) {
    this.searchKey = $event.search_string;
  }

  handleOpenFilterPopup() {
    if(this._popupFilter.isHiddenPopup) this._popupFilter.open(this.widgetSize, this.selectedLayer);
    else this._popupFilter.close();
  }

  handleFilter($event) {
    this.listCriterion = $event;
    this.loadSearchData(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      this.page,
      this.sort,
      this.sortBy,
      this.searchKey
    );
  }

  handleSelectFilter($event) {
    this.listCriterion = $event;
  }

  handleSubmitSearchAttributes() {
    this.page = 1;
    if (this.selectedLayer)
      this.loadSearchData(
        this.selectedLayer.code,
        this.selectedLayer.subCode,
        this.page,
        this.sort,
        this.sortBy,
        this.searchKey
      );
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

  //#endregion

  //#region Data

  loadSearchData(
    code: string,
    subCode: string,
    page: number,
    sort: string,
    sortBy: string,
    searchKey: string,
  ) {
    this.isSearching = true;

    this.searchService
      .searchListPaging(code, subCode, page, sort, sortBy, searchKey, this.listCriterion)
      .subscribe(
        (rs) => {
          this.isSearching = false;

          const result = rs as ApiReturnModel;
          const data = result.data as ListPagingModel;

          this.allResults = data.totalElements;
          this.showingResults = [];

          if (result.code == 0) {
            if (data.content?.length) {
              for (const item of data.content) {
                const obj = this.resultDataProcessing(item);
                this.showingResults.push(obj);
              }
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.isSearching = false;
          this.toast.error(error.message);
        }
      );
  }

  async checkPermission(objClass: LayerListModel, type: PermissionType) {
    return await this.userPermService.checkPermissionForMap(objClass, type);
  }

  //#endregion

  //#region Method

  open() {
    this.isHiddenSearchWidget = false;
    this.widgetSize = 'md';
    this.selectboxWSearchComponent.refresh();
  }

  close() {
    this.isHiddenSearchWidget = true;
    this.selectedLayer = null;
    this.clearAttributesSearch();
    this.handleClearDrawSearch();
    this._popupFilter.close();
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
    this.showingResults = [];
    for (const item of data) {
      const obj = this.resultDataProcessing(item);
      this.showingResults.push(obj);
    }
    this.isSearching = false;
  }

  resultDataProcessing(item) {
    let obj = {};
    for (let field of this.selectedLayerFields) {
      let code = Basic.lowercaseFirstLetter(field.code);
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
          value = item[code];

        if (['int', 'long', 'float', 'double'].includes(field.dataType))
          value = this.decimalPipe.transform(item[code], '1.0-10');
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
    // const result = fields.filter(field => !notShowingFields.includes(field.code));
    const result = fields.filter(
      (objField) => objField?.[ObjectFieldShowType.List]
    );
    return result;
  }

  filterNotSharingFields(fields: LayerFieldsModel[]): LayerFieldsModel[] {
    const result = fields.filter((field) => field.allowShare === 1);
    return result;
  }

  isActiveForVTU() {
    return this.basicService.isActiveForVTU();
  }

  //#endregion
}
