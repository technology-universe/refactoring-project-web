import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { RegexType } from '@app/shared/enums/auto-form-regex.enum';
import { ReportFormService } from '../../shared/services/report-form.service';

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

  constructor(
    private reportFormService: ReportFormService
  ) {}

  ngOnInit(): void {
    this.data = this.reportFormService.getEFormDataType();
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
