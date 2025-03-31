import { Component, EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-popup-license',
  templateUrl: './popup-license.component.html',
  styleUrls: ['./popup-license.component.scss'],
})
export class PopupLicenseComponent{

  isVisible = false;

  @Output() onClose = new EventEmitter<void>();

  show() {
    this.isVisible = true;
  }
  close() {
    this.isVisible = false;
    this.onClose.emit();
  }
}
