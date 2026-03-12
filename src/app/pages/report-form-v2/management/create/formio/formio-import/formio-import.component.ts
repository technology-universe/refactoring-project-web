import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormioForm } from '@formio/angular';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-formio-import',
  templateUrl: './formio-import.component.html',
  styleUrls: ['./formio-import.component.scss'],
  providers: [MessageService],
})
export class FormIOImportComponent implements OnInit {
  //#region Binding

  @Input() formTemplate: string = '';

  @Output() onChangeImportSource = new EventEmitter();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  form: FormioForm = {
    components: [],
  };
  options = {
    theme: 'vs-light',
    language: 'json',
    fontSize: 14,
    minimap: { enabled: false },
    automaticLayout: true,
    // readOnly: true,
  };
  code: string = '';

  //#endregion

  //#region Constructor

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    try {
      this.form = JSON.parse(this.formTemplate);
      this.code = JSON.stringify(this.form, null, 2);
    } catch (error) {}
  }

  //#endregion

  //#region Events

  handleChangeImportSource($event) {
    try {
      this.form = JSON.parse($event);
      this.onChangeImportSource.emit(this.code);
    } catch (error) {}
  }

  //#endregion

  //#region Remote

  //#endregion

  //#region Operators

  //#endregion
}
