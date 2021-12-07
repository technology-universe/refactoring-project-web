import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';

@Component({
  selector: 'selecbox-single-choice-doc',
  templateUrl: './selecbox-single-choice.component.html',
  styleUrls: ['./selecbox-single-choice.component.scss']
})
export class SelecboxSingleChoiceDocComponent implements OnInit {

  @Input() title: string;
  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() disabled: boolean;
  @Output() onSelect = new EventEmitter<any>();

  dropdownData: any = [];

  constructor(private fieldsService: FieldsService) { }

  ngOnInit(): void {
    if (typeof this.disabled != "boolean") this.disabled = false;
    if (!this.title) this.title = "global_selectbox-title";
    if (!this.currentValue) this.currentValue = "";
    this.loadData();
  }

  onChange($event){
    let id = $event.target.value;
    this.onSelect.emit(id);
  }

  loadData(){
    try {
      this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
        } else {
          console.error(result.message);
        }
      }, error => {
        console.error(error.statusText);
      })
    } catch (error) {
      console.error(error.statusText);
    }
  }

}