import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Basic } from '@core/lib/basic';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ParentCmbUIModel } from '@app/reused/shared/models/popup.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'auto-form-selectbox-w-search',
  templateUrl: './selectbox-w-search.component.html',
  styleUrls: ['./selectbox-w-search.component.scss'],
})
export class SelectboxSingleChoiceSearchComponent implements OnInit {
  //#region Input, Output

  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() formData: any;
  @Input() field: any;
  @Input() parentCmbUI: ParentCmbUIModel;
  @Input() valueField: string;
  @Input() displayFields: string[];
  @Input() headerFields: string[];

  @Input() searchId: any;
  @Input() placeholder: string;
  @Input() title: string;
  @Input() disabled: boolean;
  @Input() required: boolean = false;
  @Input() isCreate: boolean = false;
  @Input() valueAll: boolean = false;
  @Input() set inputAllValue(value: any) {
    if (value) {
      this.itemAllValue = value;
    }
  }

  @Output() onLoad = new EventEmitter<any>();
  @Output() onSelect = new EventEmitter<any>();
  @Output() onSelectByValueField = new EventEmitter<any>();
  @Output() onSelectObject = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _subscription: Subscription;

  showingDataByGroup: any = [];
  showingData: any = [];
  firstTitle: string = '';

  itemAllValue = {
    id: '',
    code: '',
    value: '',
    name: 'Tất cả',
  };
  //{MainApiURL}/Ward/of?parentCode={parentCode}
  dropdownData: any = [];
  url: string = '';
  private _selectedItem;
  set selectedItem(value: any) {
    this._selectedItem = value;
  }
  get selectedItem() {
    return typeof this._selectedItem === 'object'
      ? this._selectedItem?.[this.valueField]
      : this._selectedItem;
  }

  //#endregion

  //#region Constructor

  constructor(
    private _fieldsService: FieldsService,
    private _pubSubService: PubSubService,
    private _translateService: TranslateService
  ) {
    this._subscription =
      this._pubSubService.onSelectSelectboxSubjectEvent.subscribe((data) => {
        this.formData = data;
        if (this.parentCmbUI?.code && this.formData?.[this.parentCmbUI?.code]) {
          const url = this.apiUrl.replace(
            `{${this.parentCmbUI?.queryParam}}`,
            this.formData[this.parentCmbUI?.code]?.value ?? ''
          );
          if (this.url !== url) {
            this.url = url;
            this.selectedItem = undefined;
            this.currentValue = undefined;
            this.dropdownData = [];
            this.showingData = [];
            this._loadData();
          }
        }
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.valueField = this.valueField ?? 'id';
    this.displayFields = this.displayFields ?? ['name'];

    this.placeholder = this._translateService.instant('global_selectbox-title');
    if (typeof this.disabled != 'boolean') this.disabled = false;
    this.firstTitle = this.title;
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();

    if (!this.title) this.title = this.placeholder;
    if (this.currentValue === undefined || this.currentValue === null)
      this.currentValue = '';
    this.url = this.apiUrl;
    if (this.parentCmbUI?.code && this.formData?.[this.parentCmbUI?.code]) {
      this.url = this.apiUrl.replace(
        `{${this.parentCmbUI?.queryParam}}`,
        this.formData[this.parentCmbUI?.code]?.value ?? ''
      );
    }
    this.selectedItem = this.currentValue;
    this._loadData();
  }

  ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleSelectRow($event) {
    const data = $event?.value;
    this.onSelect.emit(data);

    const allValue = this.itemAllValue?.[this.valueField];
    if (this.valueAll && allValue === data) {
      this.onSelectByValueField.emit(allValue);
      this.onSelectObject.emit(this.itemAllValue);
      return;
    }

    const selectedItem = this.showingData.find(
      (element) => element?.[this.valueField] === data
    );
    this.onSelectByValueField.emit(selectedItem?.[this.valueField]);
    this.onSelectObject.emit(selectedItem);
  }

  //#endregion

  //#region Data

  private _loadData() {
    if (!this.url) {
      if (this.field?.type?.toLowerCase() === 'year') {
        this.dropdownData = this.showingData = this.getYearsList(
          this.field.minValue,
          this.field.maxValue
        );
      }
      return;
    }
    this._fieldsService.getSelectboxForPopupEditor(this.url).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data?.map((item) => {
          this.cloneValueField(item);
          return { ...this.flatNestedObject(item), ...item };
        });
        if (this.url.includes('{CatApiURL}/Province')) {
          this.dropdownData = [
            {
              id: '00000000-0000-0000-0000-000000000000',
              code: 'GR',
              name: 'Chung',
            },
            ...this.dropdownData,
          ];
        }
        this.showingData = this.valueAll
          ? [this.itemAllValue, ...this.dropdownData]
          : this.dropdownData;

        this.showingDataByGroup = [
          {
            headers: this.headerFields,
            items: this.showingData,
          },
        ];

        this.resetValue();

        if (this.required && this.isCreate && this.dropdownData?.length === 1) {
          const value = this.dropdownData[0];
          if (!this.currentValue) this.onSelect.emit(value);
          this.currentValue =
            value?.[this.field?.valueField] ?? value?.[this.valueField];
        }

        const selectedItem = !this.currentValue
          ? undefined
          : this.dropdownData.find(
              (element) =>
                element?.[this.field?.valueField] === this.currentValue ||
                element.id === this.currentValue ||
                element.Id === this.currentValue ||
                element.code === this.currentValue ||
                element.Code === this.currentValue
            );

        this.title = selectedItem?.name ?? selectedItem?.Name ?? this.title;
        this.onSelectObject.emit(selectedItem);
        this.onSelectByValueField.emit(selectedItem?.[this.valueField]);
        this.onLoad.emit(this.dropdownData);
      }
    });
  }

  //#endregion

  //#region Method

  refresh() {
    this.title = this.firstTitle;
  }

  getYearsList(minValue: string, maxValue: string) {
    const currentYear = Number(minValue);
    if (isNaN(currentYear)) return;

    const date = new Date();
    const maxYear = !maxValue?.length
      ? date.getFullYear()
      : maxValue.indexOf('{CurrentYear}') > -1
        ? date.getFullYear() + Number(maxValue.replace('{CurrentYear}', ''))
        : date.getFullYear() + Number(maxValue);

    const yearsList = Array.from(
      { length: maxYear - currentYear + 1 },
      (_, i) => {
        const value = (maxYear - i).toString();
        return {
          code: value,
          name: value,
        };
      }
    );
    return yearsList;
  }

  flatNestedObject(object) {
    return Object.assign(
      {},
      ...(function _flatten(o, parentKey) {
        return [].concat(
          ...Object.keys(o).map((k) => {
            const validKey = parentKey ? parentKey + '_' + k : k;
            const result =
              typeof o[k] === 'object'
                ? _flatten(o[k], validKey)
                : { [validKey]: o[k] };
            return result;
          })
        );
      })(object)
    );
  }

  cloneValueField(item: any) {
    const cloneFields = this.field.cloneFields;
    cloneFields?.forEach((cloneField: string) => {
      const [source, destination] = cloneField.split('-');
      if (!source || !destination) return;
      item[destination] = item[source];
    });
  }

  resetValue() {
    if (!this.currentValue) return;

    const selectedItem = this.dropdownData.find(
      (element) =>
        element?.[this.field?.valueField] === this.currentValue ||
        element.id === this.currentValue ||
        element.Id === this.currentValue ||
        element.code === this.currentValue ||
        element.Code === this.currentValue
    );
    if (selectedItem) return;

    this.onSelect.emit(undefined);
    this.onSelectObject.emit(undefined);
    this.onSelectByValueField.emit(undefined);
  }

  //#endregion
}
