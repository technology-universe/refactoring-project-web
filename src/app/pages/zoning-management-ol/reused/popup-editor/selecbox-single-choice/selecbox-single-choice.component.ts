import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'selecbox-single-choice',
  templateUrl: './selecbox-single-choice.component.html',
  styleUrls: ['./selecbox-single-choice.component.scss'],
})
export class SelecboxSingleChoiceComponent implements OnInit {
  @Input() title: string;
  @Input() apiUrl: string;
  @Input() currentValue: string;
  @Input() planningType: string;
  @Input() subCode: string;
  @Output() onSelect = new EventEmitter<any>();
  @Output() onSelectObject = new EventEmitter<any>();
  @Output() onLoad = new EventEmitter<any>();

  dropdownData: any = [];

  constructor(
    private fieldsService: FieldsService,
    private toast: ToastrService
  ) {}

  ngOnInit(): void {
    if (!this.title) this.title = 'global_selectbox-title';
    if (!this.currentValue) this.currentValue = '';
    this.loadData();
  }

  onChange($event) {
    const id = $event.target.value;
    this.onSelect.emit(id);
    this.onSelectObject.emit(this.dropdownData.find((item) => item.id === id));
  }

  loadData() {
    if (
      this.apiUrl ===
        '{CatApiURL}/ObjType/byObjClass/PlanningStatus?sortBy=code&sortOrder=asc&searchKey=' &&
      this.planningType
    ) {
      this.apiUrl = this.apiUrl + this.planningType;
    }
    this.fieldsService
      .getSelectboxForPopupEditor(this.apiUrl)
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          this.onLoad.emit(this.dropdownData);
          // if (this.subCode == "110KV" || this.subCode == "220KV" || this.subCode == "500KV") {
          //     result.data.forEach(element => {
          //         if (element.code == this.subCode) {
          //             this.dropdownData = [];
          //             this.dropdownData.push(element);
          //         }
          //     });
          // }
        }
      });
  }
}
