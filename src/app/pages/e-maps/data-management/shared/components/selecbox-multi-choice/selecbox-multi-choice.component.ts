import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { FieldsService } from '@core/services/fields/fields.service';
import { ApiReturnModel } from '@shared/models/global.model';
import { Basic } from '@app/core/lib/basic';
import { MultiChoiceListModalComponent } from '@app/reused/multi-choice-list-modal/multi-choice-list-modal.component';

@Component({
  selector: 'selecbox-multi-choice',
  templateUrl: './selecbox-multi-choice.component.html',
  styleUrls: ['./selecbox-multi-choice.component.scss'],
})
export class SelecboxMultiChoiceComponent implements OnInit {
  @ViewChild(MultiChoiceListModalComponent)
  multiChoiceListModalComponent: MultiChoiceListModalComponent;

  @Input() apiUrl: string;
  @Input() currentValue: any;
  @Input() title: string;
  @Input() disabled: boolean;
  @Input() listField: any[] = [
    { code: 'code', name: 'Mã' },
    { code: 'name', name: 'Tên' },
  ];
  @Output() onSelect = new EventEmitter<any>();

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  dropdownData: any = [];
  showingData: any = [];
  searchKey: string = '';
  returnData: any = [];
  mainApiUrl: string = '';
  searchId: string = '';

  constructor(private fieldsService: FieldsService) {}

  ngOnInit(): void {
    if (!this.title) this.title = 'global_selectbox-multichoice-title';
    if (typeof this.disabled != 'boolean') this.disabled = false;
    this.searchId = Basic.uuidGenerator();
    this.returnData = this.currentValue ? this.currentValue : [];
  }

  ngAfterViewInit() {
    this.mainApiUrl = this.apiUrl;
    this.loadData(this.searchKey);
  }

  checkCheckbox(code: string) {
    let data;

    for (let i of this.returnData) {
      if (code === i) data = code;
    }

    if (data) return true;
    else return false;
  }

  onCheck(data, isCheck: boolean) {
    if (isCheck) {
      this.returnData.push(this.getValueByFieldCode(data));
    } else {
      this.returnData = Basic.removeItem(
        this.returnData,
        this.getValueByFieldCode(data)
      );
    }
    this.onSelect.emit(this.returnData);
  }

  loadData(searchKey: string) {
    if (this.mainApiUrl.includes('?'))
      this.apiUrl = this.mainApiUrl + '&searchKey=' + searchKey;
    else this.apiUrl = this.mainApiUrl + '?searchKey=' + searchKey;

    this.fieldsService
      .getSelectboxForPopupEditor(this.apiUrl)
      .subscribe((rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.dropdownData = result.data;
          this.showingData = result.data;
        }
      });
  }

  onClickDropdown() {
    this.showingData = this.dropdownData;
  }

  onKeyUpSearch($event) {
    this.searchKey = $event.search_string;
    this.loadData(this.searchKey);
  }

  handleViewMultiChoiceList($event) {
    $event.stopPropagation();
    const selectedData = this.dropdownData.filter((item) =>
      this.currentValue?.includes(this.getValueByFieldCode(item))
    );
    this.multiChoiceListModalComponent.open(selectedData, this.listField);
  }

  getValueByFieldCode(item) {
    return item?.code ?? item?.Code;
  }

  getValueByFieldName(item) {
    return item?.name ?? item?.Name;
  }
}
