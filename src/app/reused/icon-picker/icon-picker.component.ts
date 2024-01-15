import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-icon-picker',
  templateUrl: './icon-picker.component.html',
  styleUrls: ['./icon-picker.component.scss'],
})
export class IconPickerComponent implements OnInit {
  @Input() value: string;
  @Input() disabled: boolean;
  @Output() onIconPickerSelect = new EventEmitter<any>();

  fallbackIcon = 'fa fa-user';

  constructor() {}

  ngOnInit(): void {}

  handleOpenIconPicker($event, iconPicker) {
    iconPicker.click();
  }

  handleIconPickerSelect(newIcon) {
    this.onIconPickerSelect.emit(newIcon);
  }
}
