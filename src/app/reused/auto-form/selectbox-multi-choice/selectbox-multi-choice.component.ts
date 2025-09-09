import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ParentCmbUIModel } from '@app/reused/shared/models/popup.model';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BsDropdownConfig } from 'ngx-bootstrap/dropdown';
import { MultiSelect } from 'primeng/multiselect';
import { Subscription } from 'rxjs';

@Component({
  selector: 'auto-form-multi-choice',
  templateUrl: './selectbox-multi-choice.component.html',
  styleUrls: ['./selectbox-multi-choice.component.scss'],
  providers: [
    {
      provide: BsDropdownConfig,
      useValue: { isAnimated: true, autoClose: true, insideClick: true },
    },
  ],
})
export class SelectboxMultiChoiceComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multipleDropdownData') multipleDropdownData: MultiSelect;

  @Input() apiUrl: string;
  @Input() disabled: boolean = false;
  @Input() searchId: string;
  @Input() currentValue: any[];
  @Input() formData: any;
  @Input() parentCmbUI: ParentCmbUIModel;
  @Input() valueField: string;
  @Input() filterFields: string;
  @Input() displayFields: string[];
  @Input() headerFields: string[];

  @Output() onSelect = new EventEmitter<any>();
  @Output() onSelectObject = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _subscription: Subscription;

  dropdownData: any = [];
  filterDropdownData: any = [];
  showingDataByGroup: any = [];
  listColClass: number[] = [];

  //#endregion

  //#region Constructor

  constructor(
    private _fieldsService: FieldsService,
    private _pubSubService: PubSubService
  ) {
    this._subscription =
      this._pubSubService.onSelectSelectboxSubjectEvent.subscribe((data) => {
        this.formData = data;
        if (this.parentCmbUI.code && this.formData[this.parentCmbUI.code]) {
          // this.url = this.apiUrl.replace(
          //   `{${this.parentCmbUI.queryParam}}`,
          //   this.formData[this.parentCmbUI.code].value
          // );
          // this._loadData();
          const filterField = this.parentCmbUI.queryParam.split('.');
          const filterValue = this.formData[this.parentCmbUI.code].value;
          this._filterDropdownData(filterField, filterValue);
        }
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.valueField = this.valueField ?? 'id';
    this.filterFields = this.filterFields ?? 'code,name';
    this.displayFields = !this.displayFields?.length
      ? ['code', 'name']
      : this.displayFields;

    this._loadData();
  }

  ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleCheckRow($event) {
    ($event.originalEvent as Event).stopPropagation();
    const data = $event.value;
    this.onSelect.emit(data);

    const selectedItems = this.dropdownData.filter((element) =>
      data.includes(element?.[this.valueField])
    );
    this.onSelectObject.emit(selectedItems);
    this.sortData(); 
  }
  onPanelShow() {
    this.sortData(); 
  }

  //#endregion

  //#region Data

  private _loadData() {
    const sub = this._fieldsService
      .getSelectboxForPopupEditor(this.apiUrl)
      .subscribe((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code === 0) {
          this.dropdownData = result.data?.map((item) =>
            this.flatNestedObject(item)
          );
          this.filterDropdownData = [...this.dropdownData];
          
          this.showingDataByGroup = [
            {
              headers: this.headerFields,
              items: [...this.dropdownData], 
            },
          ];

          this.listColClass = this.getColClass(this.displayFields?.length);

          const selectedItems = this.dropdownData.filter((element) =>
            this.currentValue?.includes(element?.[this.valueField])
          );
          this.onSelectObject.emit(selectedItems);

          this.sortData();
        }
      });
    this._subscription.add(sub);
  }

  private _filterDropdownData(filterFields, filterValue) {
    this.filterDropdownData = this.dropdownData?.filter(
      (item) => this.queryValueByFilterField(item, filterFields) === filterValue
    );
    this.sortData(); 
  }
  private sortData() {
    const dataToSort = this.headerFields?.length > 0
      ? this.showingDataByGroup[0].items
      : this.filterDropdownData;

    dataToSort.sort((a, b) => {
      const isASelected = this.currentValue?.includes(a[this.valueField]);
      const isBSelected = this.currentValue?.includes(b[this.valueField]);

      if (isASelected && !isBSelected) return -1; 
      if (!isASelected && isBSelected) return 1; 
      return 0; 
    });

    if (this.headerFields?.length > 0) {
      this.showingDataByGroup = [
        {
          headers: this.headerFields,
          items: [...dataToSort],
        },
      ];
    } else {
      this.filterDropdownData = [...dataToSort];
    }
  }
  //#endregion

  //#region Method

  queryValueByFilterField(item, filterFields) {
    if (!filterFields?.length) return;
    const previousFilterField = filterFields?.[0];
    const previousValue = item?.[previousFilterField];

    const nextFilterField = filterFields?.filter(
      (filterField) => filterField !== previousFilterField
    );
    if (!nextFilterField?.length) return previousValue;

    const nextValue = this.queryValueByFilterField(
      previousValue,
      nextFilterField
    );
    return nextValue;
  }

  showingCodeOrBusiCode(data) {
    const code = data.businessCode ? data.businessCode : data.code;
    return code;
  }

  flatNestedObject(object) {
    return Object.assign(
      {},
      ...(function _flatten(o, parentKey) {
        return [].concat(
          ...(!o
            ? []
            : Object.keys(o).map((k) => {
                const validKey = parentKey ? parentKey + '_' + k : k;
                const result =
                  typeof o[k] === 'object'
                    ? _flatten(o[k], validKey)
                    : { [validKey]: o[k] };
                return result;
              }))
        );
      })(object)
    );
  }

  getColClass(size = 1, result = Array(size).fill(0), total = 12) {
    if (!size) return result;
    for (let index = 0; index < size; index++) {
      if (total <= 0) return result;
      result[index]++;
      total--;
    }
    if (total > 0) this.getColClass(size, result, total);
    return result;
  }

  //#endregion
}
