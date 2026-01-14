import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import '@app/core/extensions/string-extension';
import { ViewAttachFileModalComponent } from '../view-attach-file-modal/view-attach-file-modal.component';

@Component({
  selector: 'app-content-view',
  templateUrl: './content-view.component.html',
  styleUrls: ['./content-view.component.scss'],
})
export class ContentViewComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  @Input() objField: ObjectFieldModel;
  @Input() data: any;
  @Input() value: any;
  @Input() isDetailPage: boolean = false;
  @Input() isLimittedContentLength: boolean = true;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  //#endregion

  //#region Constructor

  constructor(
    private _cdRef: ChangeDetectorRef,
    private _basicService: BasicService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this._cdRef.detectChanges();
  }

  //#endregion

  //#region Event

  openDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  hasValue() {
    const objFieldCode = this.objField?.code;
    const upperFirstLetterValue = this.data?.[objFieldCode];
    const lowerFirstLetterValue =
      this.data?.[objFieldCode?.toLowerFirstLetter()];
    const result =
      this.isValidValue(this.value) ||
      this.isValidValue(upperFirstLetterValue) ||
      this.isValidValue(lowerFirstLetterValue);
    return result;
  }

  renderDisplayValue() {
    this.value = this.value ?? this.getDisplayValue();
    const result = this.formatDisplayValue();
    return result;
  }

  renderDisplayTitle() {
    const value = this.renderDisplayValue();
    return this.objField.componentUI === 'ColorPicker' ? '' : value;
  }

  getDisplayValue(): string {
    const objFieldCode = this.objField.code;
    const upperFirstLetterValue = this.data[objFieldCode];
    const lowerFirstLetterValue = this.data[objFieldCode.toLowerFirstLetter()];
    const value = upperFirstLetterValue ?? lowerFirstLetterValue;
    const result = this.formatNumber(value);
    return result;
  }

  formatDisplayValue() {
    const dataType =
      this.objField.componentUI === 'ColorPicker'
        ? this.objField.dataType + 'color'
        : this.objField.dataType;
    const displayValue = this._basicService.formatDisplayValue(
      dataType,
      this.value,
      this.isDetailPage
    );
    return displayValue;
  }

  isValidValue(item) {
    const result =
      item instanceof Array
        ? item?.length > 0
        : item instanceof Object
        ? Object.keys(item)?.length > 0
        : item;
    return result;
  }

  formatNumber(value: any) {
    const numberDataTypes = ['int', 'long', 'float', 'double', 'decimal'];
    if (!isNaN(value) && numberDataTypes.includes(this.objField.dataType)) {
      const formattedValue = new Intl.NumberFormat('vi-VN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(Number(value));
      return formattedValue.replace(/,00$/, '');
    }
    return value;
  }

  //#endregion
}
