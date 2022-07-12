import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { ApiReturnModel } from '@app/shared/models/global.model';

@Component({
  selector: 'app-selectbox-single-choice',
  templateUrl: './selectbox-single-choice.component.html',
  styleUrls: ['./selectbox-single-choice.component.scss']
})
export class SelectboxSingleChoiceComponent implements OnInit {

    @Input() title: string;
    @Input() dropdownData: any = [];
    @Input() currentValue: string;
    @Input() disabled: boolean;
    @Output() onSelect = new EventEmitter<any>();

    constructor() { }

    ngOnInit(): void {
      if (typeof this.disabled != "boolean") this.disabled = false;
      if (!this.title) this.title = "global_selectbox-title";
      if (!this.currentValue) this.currentValue = "";
    }

    onChange($event){
      let id = $event.target.value;
      this.onSelect.emit(id);
    }
}
