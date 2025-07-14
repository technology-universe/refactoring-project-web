import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Script } from '@core/models/rpa.model';

@Component({
  selector: 'app-script-form',
  templateUrl: './script-form.component.html',
})
export class ScriptFormComponent {
  @Input() script: Script | null = null;
  @Output() save = new EventEmitter<Partial<Script>>();
  @Output() cancel = new EventEmitter<void>();

  scriptForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.scriptForm = this.fb.group({
      id: [''],
      code: ['', Validators.required],
      name: ['', Validators.required],
      description: [''],
      urlScript: [''],
      status: ['1'],
    });
  }

  ngOnChanges(): void {
    if (this.script) {
      this.scriptForm.patchValue(this.script);
    } else {
      this.scriptForm.reset({ status: '1' });
    }
  }

  hanldeSave(): void {
    if (this.scriptForm.valid) {
      this.save.emit(this.scriptForm.value);
    }
  }
}
