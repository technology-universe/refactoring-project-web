import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import {
  LayerListModel,
  LayerFieldsModel,
  ObjClassEvent,
} from '@shared/models/layerlist.model';
import { SearchboxComponent } from '@reused/searchbox/searchbox.component';

@Component({
  selector: 'obj-field-config',
  templateUrl: './obj-field-config.component.html',
  styleUrls: ['./obj-field-config.component.scss'],
})
export class ObjFieldConfigComponent implements OnInit {
  //#region Input, Output

  @ViewChild(SearchboxComponent) _searchbox: SearchboxComponent;

  @Input() set layerAttributes(value: LayerFieldsModel[]) {
    this._layerAttributes = value;
  }
  get layerAttributes(): LayerFieldsModel[] {
    return this._layerAttributes;
  }
  @Input() set selectedLayer(value: LayerListModel) {
    this._selectedLayer = value;
  }
  get selectedLayer(): LayerListModel {
    return this._selectedLayer;
  }
  @Input() set isShowLoading(value: boolean) {
    this._isShowLoading = value;
  }
  get isShowLoading(): boolean {
    return this._isShowLoading;
  }

  @Output() onSelectRow = new EventEmitter<ObjClassEvent>();
  @Output() onSearch = new EventEmitter<string>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _layerAttributes: LayerFieldsModel[] = [];
  private _selectedLayer: LayerListModel;
  private _isShowLoading: boolean = false;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  searchKey: string = '';
  //pagination
  pageSize: number = 10;
  page: number = 1;


  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Data

  //#endregion

  //#region Event

  handleSelectRow(attr) {
    this.onSelectRow.emit(attr);
  }

  handleSearch($event) {
    this.searchKey = $event.search_string;
    this.page = 1;
    this.onSearch.emit(this.searchKey);
  }

  //#endregion

  //#region Method

  refreshSearchBox() {
    this.searchKey = '';
    this._searchbox.refresh();
  }

  //#endregion
}
