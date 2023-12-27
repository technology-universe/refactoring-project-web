import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Basic } from '@core/lib/basic';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ParentCmbUIModel } from '@app/reused/shared/models/popup.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { Subscription } from 'rxjs';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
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
  @Input() parentCmbUI: ParentCmbUIModel;
  @Input() valueField: string;
  @Input() displayField: string;

  @Input() searchId: any;
  @Input() placeholder: string;
  @Input() title: string;
  @Input() disabled: boolean;
  @Input() valueAll: boolean = false;
  @Input() set inputAllValue(value: any) {
    if (value) {
      this.itemAllValue = value;
    }
  }

  @Output() onSelect = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _subscription: Subscription;

  showingData: any = [];
  firstTitle: string = '';

  itemAllValue = {
    code: '',
    value: '',
    name: 'Tất cả',
  };
  //{MainApiURL}/Ward/of?parentCode={parentCode}
  dropdownData: any = [];
  url: string = '';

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
        this.url = this.apiUrl;
        if (this.parentCmbUI?.code && this.formData[this.parentCmbUI?.code]) {
          this.url = this.apiUrl.replace(
            `{${this.parentCmbUI?.queryParam}}`,
            this.formData[this.parentCmbUI?.code].value
          );
          this._loadData();
        }
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.placeholder = this._translateService.instant('global_selectbox-title');
    if (typeof this.disabled != 'boolean') this.disabled = false;
    this.firstTitle = this.title;
    if (!this.searchId) this.searchId = Basic.uuidGenerator();
    else this.searchId = this.searchId + Basic.uuidGenerator();

    this.valueField = this.valueField ?? 'code';
    this.displayField = this.displayField ?? 'name';

    if (!this.title) this.title = this.placeholder;
    if (this.currentValue === undefined || this.currentValue === null)
      this.currentValue = '';
    this.url = this.apiUrl;
    if (this.parentCmbUI?.code && this.formData[this.parentCmbUI?.code]) {
      this.url = this.apiUrl.replace(
        `{${this.parentCmbUI?.queryParam}}`,
        this.formData[this.parentCmbUI?.code].value
      );
    }
    this._loadData();
  }

  ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  //#endregion

  //#region Event

  handleSelectRow($event) {
    const data = $event.value;
    const selectedItem = this.showingData.find(
      (element) => element?.[this.valueField] === data
    );
    this.onSelect.emit(selectedItem);
  }

  //#endregion

  //#region Data

  private _loadData() {
    if (!this.url) return;
    let url = AutoFormProcess.updateQueryStringParameter(
      this.url,
      'sortBy',
      'name'
    );
    url = AutoFormProcess.updateQueryStringParameter(url, 'sortOrder', 'asc');
    this._fieldsService.getSelectboxForPopupEditor(url).subscribe((rs) => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data;

        this.showingData = this.valueAll
          ? [this.itemAllValue, ...this.dropdownData]
          : this.dropdownData;

        const selectedItem = this.dropdownData.find(
          (element) => element.code == this.currentValue
        );
        this.title = selectedItem?.name ?? this.title;
      }
    });
  }

  //#endregion

  //#region Method

  refresh() {
    this.title = this.firstTitle;
  }

  renderHTML(data: any) {
    const value = data?.name;
    const isHTML = value?.startsWith('&html&');
    if (!isHTML) return;

    const listHTMLConfig = value?.replace('&html&', '')?.split('&');

    const tagName = listHTMLConfig
      ?.find((HTMLConfig) => HTMLConfig?.startsWith('tag-'))
      ?.replace('tag-', '');
    if (!tagName) return;

    const className =
      listHTMLConfig
        ?.find((HTMLConfig) => HTMLConfig?.startsWith('class-'))
        ?.replace('class-', '') ?? '';
    const style =
      listHTMLConfig
        ?.find((HTMLConfig) => HTMLConfig?.startsWith('style-'))
        ?.replace('style-', '') ?? '';
    const content =
      listHTMLConfig
        ?.find((HTMLConfig) => HTMLConfig?.startsWith('content-'))
        ?.replace('content-', '') ?? '';

    return {
      tagName: tagName,
      className: className,
      style: style,
      content: content,
    };
  }

  //#endregion
}
