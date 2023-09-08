import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ObjectFieldModel } from '@shared/models/main.model';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { Basic } from '@core/lib/basic';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
import { DrawType } from '@app/core/map-ol/enums/drawType';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'view-detail',
  templateUrl: './view-detail.component.html',
  styleUrls: ['./view-detail.component.scss'],
})
export class ViewDetailComponent implements OnInit {
  @ViewChild(ViewAttachFileModalComponent)
  _viewAttachFileModal: ViewAttachFileModalComponent;

  @Input() objFields: ObjectFieldModel[];
  @Input() notShowFields: string[];
  @Input() data;

  drawType = DrawType;

  constructor(private _basicService: BasicService) {}

  ngOnInit(): void {}

  ngOnChanges(): void {
    if (this.objFields.length > 0 && this.data) this.setValue();
  }

  setValue() {
    for (const item of this.objFields) {
      for (const [key, value] of Object.entries(this.data)) {
        if (item.code?.toLowerCase() === key.toLowerCase()) {
          if (item.componentUI === 'TextArea') {
            item.value = value
              ? AutoFormProcess.formatTextArea(value?.toString())
              : value;
          } else {
            item.value = value;
          }
        }
      }
    }
  }

  checkNotShowFields(item: ObjectFieldModel) {
    return this.notShowFields?.some(
      (n) => n.toLowerCase() === item?.code?.toLowerCase()
    );
  }

  formatDateTime(date: string) {
    if (typeof date !== 'string' || !date) return;
    return Basic.formatDateTime(date);
  }

  openDocViewer(srcUrl: string) {
    if (typeof srcUrl !== 'string' || !srcUrl) return;
    this._viewAttachFileModal.open(srcUrl);
  }

  renderFileName(srcUrl: string) {
    if (typeof srcUrl !== 'string' || !srcUrl) return;
    const arrItem = srcUrl?.split('/');
    const fileName = arrItem?.length > 0 ? arrItem[arrItem.length - 1] : '';
    return fileName;
  }
  
  getGeoCoordinate(value, dataType) {
    if (!value || !dataType) return;

    const geoValue =
      // Ex: POINT(570628.824312689 1239160.8581573) => [570628.824312689, 1239160.8581573]
      dataType === 'GeoPoint'
        ? value?.replace('POINT(', '')?.replace(')', '')?.split(' ').map(Number)
        : // Ex: POLYGON((570628.824312689 1239160.8581573, 570628.824312689 1239160.8581573)) => [570628.824312689 1239160.8581573, 570628.824312689 1239160.8581573]
        dataType === 'GeoPolygon'
        ? value
            ?.replace('POLYGON((', '')
            ?.replace('))', '')
            ?.replace(', ', ',')
            ?.split(',')
            ?.map((coordinate) => coordinate?.split(' ')?.map(Number))
        : dataType === 'Shape<double[]>' && value?.includes('POINT(')
        ? value?.replace('POINT(', '')?.replace(')', '')?.split(' ').map(Number)
        : dataType === 'Shape<double[][][]>' && value?.includes('POLYGON((')
        ? value?.replace('POINT(', '')?.replace(')', '')?.split(' ').map(Number)
        : value;

    return geoValue;
  }

  renderDisplayValue(objField) {
    const dataType = objField.dataType;

    if (dataType.toLowerCase() === 'objtype') {
      return objField?.value?.name;
    }

    return this._basicService.renderDisplayValue(dataType, objField?.value);
  }
}
