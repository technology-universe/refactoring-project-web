import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { BsDropdownConfig } from 'ngx-bootstrap/dropdown';

@Component({
  selector: 'auto-form-multi-choice',
  templateUrl: './selectbox-multi-choice.component.html',
  styleUrls: ['./selectbox-multi-choice.component.scss'],
  providers: [
    {
      provide: BsDropdownConfig,
      useValue: { isAnimated: true, autoClose: true, insideClick: true },
    },
  ],
})
export class SelectboxMultiChoiceComponent implements OnInit {
  //#region Input, Output

  @Input() apiUrl: string;
  @Input() disabled: boolean = false;
  @Input() searchId: string;
  @Input() currentValue: any[];

  @Output() onSelect = new EventEmitter<any>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  dropdownData: any = [];

  //#endregion

  //#region Constructor

  constructor(private _fieldsService: FieldsService) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  //#endregion

  //#region Event

  handleCheckRow($event) {
    const data = $event.value;
    this.onSelect.emit(data);
  }

  //#endregion

  //#region Data

  private _loadData() {
    this._fieldsService
      .getSelectboxForPopupEditor(this.apiUrl)
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
        }
      });
  }

  //#endregion

  //#region Method

  showingCodeOrBusiCode(data) {
    const code = data.businessCode ? data.businessCode : data.code;
    return code;
  }

  //#endregion
}
