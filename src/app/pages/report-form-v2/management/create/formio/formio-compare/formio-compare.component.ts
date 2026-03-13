import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  FormioComponent,
  FormioForm,
  FormioRefreshValue,
} from '@formio/angular';
import { MessageService } from 'primeng/api';
import { DiffEditorModel } from 'ngx-monaco-editor';

@Component({
  selector: 'app-formio-compare',
  templateUrl: './formio-compare.component.html',
  styleUrls: ['./formio-compare.component.scss'],
  providers: [MessageService],
})
export class FormIOCompareComponent implements OnInit {
  //#region Binding

  @ViewChild('modifiedFormComponent') modifiedFormComponent: FormioComponent;

  @Input() originalFormTemplate: string = '';
  @Input() set modifiedFormTemplate(value: string) {
    try {
      this.modifiedForm = JSON.parse(value);
      this.modifiedModel.code = JSON.stringify(this.modifiedForm, null, 2);
    } catch (error) {}
  }

  @Output() onChangeImportSource = new EventEmitter();

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  diffEditor: any;

  originalForm: FormioForm = {
    components: [],
  };
  modifiedForm: FormioForm = {
    components: [],
  };

  options = {
    theme: 'vs-light',
    language: 'json',
    fontSize: 14,
    minimap: { enabled: false },
    automaticLayout: true,
    originalEditable: false,
    // readOnly: true,
  };
  originalModel: DiffEditorModel = {
    code: '',
    language: 'json',
  };
  modifiedModel: DiffEditorModel = {
    code: '',
    language: 'json',
  };

  //#endregion

  //#region Constructor

  //#endregion

  //#region Hooks

  ngOnInit(): void {
    try {
      this.originalForm = JSON.parse(this.originalFormTemplate);
      this.originalModel.code = JSON.stringify(this.originalForm, null, 2);
    } catch (error) {}
  }

  //#endregion

  //#region Events

  onDiffInit(editor: any) {
    this.diffEditor = editor;

    editor.getModifiedEditor().onDidChangeModelContent(() => {
      const value = editor.getModifiedEditor().getValue();

      try {
        const form = JSON.parse(value);
        this.modifiedFormComponent.onRefresh({
          form: form,
        });
        this.modifiedForm = form;
        this.onChangeImportSource.emit(value);
      } catch (error) {}
    });
  }

  //#endregion

  //#region Remote

  //#endregion

  //#region Operators

  //#endregion
}
