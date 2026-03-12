import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilderComponent, FormioForm } from '@formio/angular';
import { MessageService } from 'primeng/api';
import { DiffEditorModel } from 'ngx-monaco-editor';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-formio',
  templateUrl: './formio.component.html',
  styleUrls: ['./formio.component.scss'],
  providers: [MessageService],
})
export class FormIOComponent implements OnInit {
  //#region Binding

  @ViewChild(FormBuilderComponent) formBuilderComponent: FormBuilderComponent;

  @Input() set formioSchema(value: Object) {
    try {
      this.form = value ?? this.form;
      this.source = JSON.stringify(this.form, null, 2);
      this.backupSource = this.source;
      this.formBuilderComponent?.rebuildForm(this.form, this.formOptions);
    } catch (error) {}
  }

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Forms

  //#endregion

  //#region Variables

  formOptions = {
    noAlerts: true,
    disableAlerts: true,
    noDefaultSubmitButton: true,
  };

  form: FormioForm = {
    components: [],
  };
  backupSource: string;
  source: string;
  importSource: string;
  isPreview = false;
  isCompare = false;

  options = {
    theme: 'vs-light',
    language: 'json',
    fontSize: 14,
    minimap: { enabled: false },
    automaticLayout: true,
    disableMonospaceOptimizations: true,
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

  constructor(
    private _messageService: MessageService,
    private _toastrService: ToastrService
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleChangeImportSource(source: string) {
    this.importSource = source;
  }

  handleChange(event) {
    this.source = !event?.form?.components
      ? this.source
      : JSON.stringify(event.form, null, 2);
  }

  handleChangeJsonSource() {
    this._messageService.clear();
    try {
      const form = JSON.parse(this.importSource);
      this.formBuilderComponent?.rebuildForm(form, this.formOptions);
      this.source = this.importSource;
      this.isPreview = false;
      this._toastrService.success(
        'Áp dụng thành công thay đổi mới vào biểu mẫu hiện tại'
      );
    } catch (error) {
      this._toastrService.error('Mã nguồn JSON không hợp lệ');
    }
  }

  handleCompareSource() {
    this.isCompare = !this.isCompare;
  }

  handleResetForm() {
    this._messageService.clear();
    try {
      const form = JSON.parse(this.backupSource);
      this.formBuilderComponent?.rebuildForm(form, this.formOptions);
      this.source = this.backupSource;
      this._toastrService.success('Đặt lại thành công');
    } catch (error) {}
  }

  handleDownloadJsonSource(): void {
    const filename = 'source.json';
    const blob = new Blob([this.source], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  handleFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/json') {
      const reader = new FileReader();

      reader.onload = (e: any) => {
        this._messageService.clear();
        try {
          const jsonData = JSON.parse(e.target.result);
          this.importSource = JSON.stringify(jsonData, null, 2);
          this.isPreview = true;
        } catch (error) {
          this._toastrService.error('Mã nguồn JSON của tệp tin không hợp lệ');
        } finally {
          event.target.value = null;
        }
      };

      reader.readAsText(file);
    } else {
      this._toastrService.error('Tệp tin không đúng định dạng .json');
      event.target.value = null;
    }
  }

  handleSourceChange($event) {
    try {
      const form = JSON.parse($event);
      this.formBuilderComponent?.rebuildForm(form);
    } catch (error) {}
  }

  //#endregion

  //#region Remote

  //#endregion

  //#region Operators

  //#endregion
}
