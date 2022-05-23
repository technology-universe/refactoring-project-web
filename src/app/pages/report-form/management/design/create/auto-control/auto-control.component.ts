import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';

@Component({
  selector: 'auto-control',
  templateUrl: './auto-control.component.html',
  styleUrls: ['./auto-control.component.scss']
})
export class AutoControlComponent implements OnInit {
  @Output() onSelectControl = new EventEmitter<object>();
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
        code: 'text',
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
        code: 'decimal',
        componentUi: 'InputText',
        validateRegex: RegexType.NUM_DEC,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_code',
        code: 'code',
        componentUi: 'InputText',
        validateRegex: RegexType.CODE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_mail',
        code: 'mail',
        componentUi: 'InputText',
        validateRegex: RegexType.MAIL,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_phone',
        code: 'phone',
        componentUi: 'InputText',
        validateRegex: RegexType.PHONE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_date',
        code: 'date',
        componentUi: 'Calendar(Date)',
        validateRegex: RegexType.DATE,
        draggable: true,
        classIcon: 'mdi mdi-pencil'
      }, {
        name: 'global_datatype_time',
        code: 'time',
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
    this.onSelectControl.emit(data);
  }

  handleControlDragEnd(event, data) {
    event.target.classList.remove('dragging');
  }
}
