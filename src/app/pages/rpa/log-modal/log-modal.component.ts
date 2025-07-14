import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Log } from '@core/models/rpa.model';

@Component({
  selector: 'app-log-modal',
  templateUrl: './log-modal.component.html',
})
export class LogModalComponent {
  @Input() log: Log | null = null;
  @Input() scriptId: string;
  @Output() save = new EventEmitter<Partial<Log>>();
  @Output() cancel = new EventEmitter<void>();

  logForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.logForm = this.fb.group({
      id: [''],
      scriptId: [''],
      message: ['', Validators.required],
      durationSeconds: [0],
    });
  }

  ngOnChanges(): void {
    if (this.log) {
      this.logForm.patchValue({
        id: this.log.id,
        scriptId: this.log.scriptId,
        message: this.log.message,
        durationSeconds: this.log.durationSeconds,
      });
    }
  }

  handleSave(): void {
    if (this.logForm.valid) {
      this.save.emit(this.logForm.value);
    }
  }
}
