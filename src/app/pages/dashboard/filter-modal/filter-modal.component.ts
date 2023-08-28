import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import {
  BsDaterangepickerContainerComponent,
  BsDaterangepickerDirective,
  BsLocaleService,
} from 'ngx-bootstrap/datepicker';
import { CalendarCellViewModel } from 'ngx-bootstrap/datepicker/models';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss'],
})
export class FilterModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('template') modalLicense: any;

  @Output() onSubmit = new EventEmitter<any>();

  @Input() size: string = 'md';
  @Input() listPermissionGroup: GroupPermissionModel[] = [];
  @Input() selectedPermissionGroup: GroupPermissionModel = {
    id: '',
    code: '',
    name: '--- Chọn nhóm quyền ---',
  } as GroupPermissionModel;

  //#endregion

  //#region Constant

  readonly DATE_PICKER = 'date';
  readonly MONTH_PICKER = 'month';
  readonly YEAR_PICKER = 'year';

  //#endregion

  //#region Variable

  datepickerType: string;
  dateRange: Date[];
  monthRange: Date[];
  yearRange: Date[];

  modalReference: BsModalRef;
  closeResult: string;

  modalTitle: string;
  subTitle: string;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: BsModalService,
    private _localeService: BsLocaleService
  ) {
    this._localeService.use('vi');

    this.datepickerType = this.DATE_PICKER;

    const today = new Date();
    this.dateRange = [
      new Date(today.getFullYear(), today.getMonth(), 1),
      new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999),
    ];
    this.monthRange = [
      new Date(today.getFullYear(), 0, 1),
      new Date(today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];
    this.yearRange = [
      new Date(today.getFullYear() - 1, 0, 1),
      new Date(today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleSubmit() {
    const data = {
      selectedPermissionGroup: this.selectedPermissionGroup,
    };
    if (this.datepickerType) {
      data['timeRange'] = {
        type: this.datepickerType,
        value: this.getDatepickerValue(),
      };
    }
    this.onSubmit.emit(data);
    this.close();
  }

  handleSelectPermissionGroup($event) {
    this.selectedPermissionGroup = $event.data as GroupPermissionModel;
  }

  handleOpenMonthCalendar(
    $event,
    bsDaterangepicker: BsDaterangepickerDirective
  ) {
    const container = $event as BsDaterangepickerContainerComponent;

    container.setRangeOnCalendar({
      label: '',
      value: this.monthRange,
    });

    container.monthSelectHandler = (event: CalendarCellViewModel): void => {
      const date = event.date;
      const label = event.label;

      const chosenRange = container.chosenRange;
      if (chosenRange?.length > 1) {
        container.setRangeOnCalendar({
          label: label,
          value: [date],
        });
        return;
      }

      chosenRange.push(date);
      if (chosenRange?.length > 1) {
        chosenRange.sort((a: Date, b: Date) => a.getTime() - b.getTime());
        this.monthRange = chosenRange;
        bsDaterangepicker.bsValue = chosenRange;
        bsDaterangepicker.hide();
        return;
      }
      container.setRangeOnCalendar({ label: label, value: chosenRange });
      // container._store.dispatch(container._actions.select(date));
    };
    container.setViewMode(this.MONTH_PICKER);
  }

  handleOpenYearCalendar(
    $event,
    bsDaterangepicker: BsDaterangepickerDirective
  ) {
    const container = $event as BsDaterangepickerContainerComponent;

    container.setRangeOnCalendar({
      label: '',
      value: this.yearRange,
    });

    container.yearSelectHandler = (event: CalendarCellViewModel): void => {
      const date = event.date;
      const label = event.label;

      const chosenRange = container.chosenRange;
      if (chosenRange?.length > 1) {
        container.setRangeOnCalendar({
          label: label,
          value: [date],
        });
        return;
      }

      chosenRange.push(date);
      if (chosenRange?.length > 1) {
        chosenRange.sort((a: Date, b: Date) => a.getTime() - b.getTime());
        this.yearRange = chosenRange;
        bsDaterangepicker.bsValue = chosenRange;
        bsDaterangepicker.hide();
        return;
      }
      container.setRangeOnCalendar({ label: label, value: chosenRange });
      // container._store.dispatch(container._actions.select(date));
    };
    container.setViewMode(this.YEAR_PICKER);
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open(modalTitle, title = '', subTitle = '') {
    this.modalTitle = modalTitle;
    this.subTitle = subTitle;
    this.modalReference = this._modalService.show(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
    });
  }

  close() {
    this.modalReference?.hide();
  }

  isDisabled() {
    return (
      !this.selectedPermissionGroup?.code ||
      !this.datepickerType ||
      !this.getDatepickerValue()
    );
  }

  getDatepickerValue() {
    let result;
    switch (this.datepickerType) {
      case this.DATE_PICKER:
        result = this.dateRange;
        break;
      case this.MONTH_PICKER:
        result = this.monthRange;
        break;
      case this.YEAR_PICKER:
        result = this.yearRange;
        break;
    }
    return result;
  }

  //#endregion
}
