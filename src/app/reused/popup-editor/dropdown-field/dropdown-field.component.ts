import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { FieldsDictionaryService } from '@core/services/fields-dictionary/fields-dictionary.service';
import { ApiReturnModel } from '@shared/models/global.model';

@Component({
  selector: 'dropdown-field',
  templateUrl: './dropdown-field.component.html',
  styleUrls: ['./dropdown-field.component.scss']
})
export class DropdownFieldComponent implements OnInit {

  @Input() title: string;
  @Input() code: string;
  @Input() parentId: string; //718 : TP Thủ dầu một
  @Input() currentValue: string;
  @Output() onSelect = new EventEmitter<any>();

  dropdownData: any = [];

  constructor(private fieldsDictionaryService: FieldsDictionaryService) { }

  ngOnInit(): void {
    if (!this.title) this.title = "global_selectbox-title";
    this.loadData()
  }

  onChange($event){
    let id = $event.target.value;
    this.onSelect.emit(id);
  }

  loadData(){
    try {
      this.fieldsDictionaryService.getFieldsDropdownData(this.code, this.parentId).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          console.log(this.dropdownData)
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
