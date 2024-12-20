import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';

@Component({
  selector: 'selecbox-single-choice',
  templateUrl: './selecbox-single-choice.component.html',
  styleUrls: ['./selecbox-single-choice.component.scss']
})
export class SelecboxSingleChoiceComponent implements OnInit {

  @Input() title: string;
  @Input() set apiUrl(value: string) {
    if (!value) return;
    this.loadData(value);
  };
  @Input() currentValue: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();
  @Output() onLoad = new EventEmitter<any>();

  dropdownData: any = [];

  constructor(private fieldsService: FieldsService) { }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-title";
    if (typeof this.disabled != "boolean") this.disabled = false;
    if (!this.currentValue) this.currentValue = "";
  }

  onChange($event){
    let id = $event.target.value;
    this.onSelect.emit(id);
  }

  loadData(url){
    this.fieldsService.getSelectboxForPopupEditor(url).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.dropdownData = result.data;
        this.onLoad.emit(this.dropdownData)
      } 
    })
  }

}