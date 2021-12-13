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
  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() planningType: string;
  @Output() onSelect = new EventEmitter<any>();

  dropdownData: any = [];

  constructor(private fieldsService: FieldsService) { }

  ngOnInit(): void {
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
      if (this.apiUrl == "{MainApiURL}/ObjType/byObjClass/PlanningStatus?sortBy=code&sortOrder=asc&searchKey=" && this.planningType) {
        this.apiUrl = this.apiUrl + this.planningType;
      }
      this.fieldsService.getSelectboxForPopupEditor(this.apiUrl).subscribe(rs => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          //console.log({data: this.dropdownData});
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