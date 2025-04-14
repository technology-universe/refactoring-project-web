import { Component, EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-popup-waring',
  templateUrl: './popup-waring.component.html',
  styleUrls: ['./popup-waring.component.scss'],
})
export class PopupWaringComponent{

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
