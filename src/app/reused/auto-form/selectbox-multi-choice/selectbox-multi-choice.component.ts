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

  @Output() onSelect = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _subscription: Subscription;

  dropdownData: any = [];
  filterDropdownData: any = [];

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
    this._loadData();
  }

  ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleCheckRow($event) {
    const data = $event.value;
    this.onSelect.emit(data);
  }

  //#endregion

  //#region Data

  private _loadData() {
    this._fieldsService
      .getSelectboxForPopupEditor(this.apiUrl)
      .subscribe((rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          this.filterDropdownData = result.data;
          
          const codeField = this.getFieldCode('code');
          const nameField = this.getFieldCode('name');
          this.valueField = this.valueField ?? codeField;
          this.filterFields = this.filterFields ?? [codeField, nameField].join(',');
          this.displayFields = this.displayFields ?? [codeField, nameField];
        }
      });
  }

  private _filterDropdownData(filterFields, filterValue) {
    this.filterDropdownData = this.dropdownData?.filter(
      (item) => this.queryValueByFilterField(item, filterFields) === filterValue
    );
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

  getFieldCode(fieldCode) {
    if (!this.dropdownData?.[0]) return;

    const field = Object.keys(this.dropdownData?.[0]).find(
      (key) => key.toLowerCase() === fieldCode
    );
    return field;
  }

  //#endregion
}
