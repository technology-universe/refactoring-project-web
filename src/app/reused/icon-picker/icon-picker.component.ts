import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-icon-picker',
  templateUrl: './icon-picker.component.html',
  styleUrls: ['./icon-picker.component.scss'],
})
export class IconPickerComponent implements OnInit {
  @Input() value: any;
  @Output() onIconPickerSelect = new EventEmitter<any>();

  fallbackIcon = 'fa fa-user';

  constructor() {}

  ngOnInit(): void {}

  handleIconPickerSelect(newIcon) {
    this.value = newIcon;
    this.onIconPickerSelect.emit(newIcon);
  }
}
