import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ObjectFieldModel } from '@shared/models/main.model';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { Basic } from '@core/lib/basic';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';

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
  @Input() numberOfColumns: number = 1;
  @Input() isSpecialPage: boolean = false;

  constructor() {}

  ngOnInit(): void {}

  ngOnChanges(): void {
    if (this.objFields?.length > 0 && this.data) this.setValue();
  }

  setValue() {
    for (let item of this.objFields) {
      for (const [key, value] of Object.entries(this.data)) {
        if (item.code?.toLowerCase() === key.toLowerCase()) {
          if (item.componentUI === 'TextArea') {
            let str_val = value as string;
            item.value = AutoFormProcess.formatTextArea(str_val);
          } else {
            item.value = value;
          }
        }
      }
    }
  }

  checkNotShowFields(item: ObjectFieldModel) {
    if (
      this.notShowFields.some(
        (n) => n.toLowerCase() == item.code?.toLowerCase()
      )
    )
      return true;
    return false;
  }
  
  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  openDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }

  renderFileName(srcUrl: string) {
    let arrItem = srcUrl.split('/');
    let fileName = arrItem[arrItem.length - 1];
    return fileName;
  }
}
