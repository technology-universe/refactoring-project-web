import {
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormioForm } from '@formio/angular';
import { MessageService } from 'primeng/api';
import { Formio } from 'formiojs';
import bootstrap4 from '@formio/bootstrap/dist/bootstrap4';

// Ép Form.io sử dụng template Bootstrap 4
// Formio.use(bootstrap4);

@Component({
  selector: 'app-formio',
  templateUrl: './formio.component.html',
  styleUrls: ['./formio.component.scss'],
  providers: [MessageService],
})
export class FormIOComponent implements OnInit {
  //#region Binding

  @Output() onChangeForm = new EventEmitter<string>();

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
  source: string;
  isPreview = false;

  //#endregion

  //#region Constructor

  constructor(private _messageService: MessageService) {
    try {
      const formTemplate = localStorage.getItem('formTemplate');
      this.form = formTemplate ? JSON.parse(formTemplate) : this.form;
    } catch (error) {}
    this.source = JSON.stringify(this.form, null, 4);
  }

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleChange(event) {
    this.source = !event?.form?.components
      ? this.source
      : JSON.stringify(event.form, null, 4);
    this.onChangeForm.emit(JSON.stringify(event.form));
  }

  handleChangeJsonSource() {
    this._messageService.clear();
    try {
      this.form = JSON.parse(this.source);
    } catch (error) {
      this.showErrorMessage();
    }
  }

  handleDownloadJsonSource(): void {
    const filename = 'source.json';
    const blob = new Blob([this.source], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename; // Set the desired filename

    // Append anchor to body, click it, and remove it
    document.body.appendChild(a);
    a.click();

    // Clean up by revoking the object URL and removing the anchor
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
          // Parse the JSON data from the file content
          const jsonData = JSON.parse(e.target.result);
          this.source = JSON.stringify(jsonData, null, 4);
          // You can now use this.jsonData in your application
        } catch (error) {
          this.showErrorMessage('Mã nguồn JSON của tệp tin không hợp lệ');
        }
      };

      // Read the file content as text
      reader.readAsText(file);
    } else {
      this.showErrorMessage('Tệp tin không đúng định dạng .json');
      event.target.value = null;
    }
  }

  //#endregion

  //#region Remote

  //#endregion

  //#region Operators

  showErrorMessage(errorMessage: string = 'Mã nguồn JSON không hợp lệ'): void {
    this._messageService.add({
      severity: 'error',
      detail: errorMessage,
    });
  }

  //#endregion
}
