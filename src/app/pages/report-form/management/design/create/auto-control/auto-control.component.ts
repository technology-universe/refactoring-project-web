import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';

@Component({
  selector: 'auto-control',
  templateUrl: './auto-control.component.html',
  styleUrls: ['./auto-control.component.scss']
})
export class AutoControlComponent implements OnInit {
  @Output() onSelectControl = new EventEmitter<object>();
  @Output() onDragStart = new EventEmitter<object>();
  @Output() onDragEnd = new EventEmitter<object>();
  data: any = [];

  constructor() {}

  ngOnInit(): void {
    this.data = [
      {
        name: 'global_datatype_string',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_textarea',
        code: 'string',
        componentUi: 'TextArea',
        validateRegex: RegexType.TEXT,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_int',
        code: 'int',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_INT,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_decimal',
        code: 'double',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_DEC,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_code',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.CODE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_mail',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.MAIL,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_phone',
        code: 'string',
        componentUi: 'InputText',
        validateRegex: RegexType.PHONE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_date',
        code: 'Date',
        componentUi: 'Calendar(Date)',
        validateRegex: RegexType.DATE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_time',
        code: 'DateTime',
        componentUi: 'Calendar(Time)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_single-combobox',
        code: 'single-combobox',
        componentUi: 'Combobox(SingleChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_multi-combobox',
        code: 'multi-combobox',
        componentUi: 'Combobox(MultiChoice)',
        validateRegex: RegexType.NONE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }
    ];
  }

  handleControlDragStart(event, data) {
    event.target.classList.add('dragging');
    this.onDragStart.emit(event);
    this.onSelectControl.emit(data);
  }

  handleControlDragEnd(event, data) {
    this.onDragEnd.emit(event);
    event.target.classList.remove('dragging');
  }
}
