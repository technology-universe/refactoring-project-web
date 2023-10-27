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
import { Subscription } from 'rxjs';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ComponentFilterType } from '@app/shared/enums/component-type.enum';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss'],
})
export class FilterModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('template') modalLicense: any;

  @Output() onSubmit = new EventEmitter<any>();
  @Output() onLoadFilter = new EventEmitter<any>();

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

  private _onReloadDataComponentSubjectEvent$: Subscription;

  today: Date;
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
    private _localeService: BsLocaleService,
    private _pubSubService: PubSubService
  ) {
    this._localeService.use('vi');

    this.datepickerType = this.DATE_PICKER;

    this.today = new Date();
    this.dateRange = [
      new Date(this.today.getFullYear(), this.today.getMonth(), 1),
      new Date(
        this.today.getFullYear(),
        this.today.getMonth() + 1,
        0,
        23,
        59,
        59,
        999
      ),
    ];
    this.monthRange = [
      new Date(this.today.getFullYear(), 0, 1),
      new Date(this.today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];
    this.yearRange = [
      new Date(this.today.getFullYear() - 1, 0, 1),
      new Date(this.today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];

    this._onReloadDataComponentSubjectEvent$ =
      this._pubSubService.onReloadDataComponentSubjectEvent.subscribe(
        (value) => {
          try {
            const filterCondition = value?.filterCondition;
            const refresh = value?.refresh ?? false;
            const data = JSON.parse(filterCondition);
            const type = data?.type;
            const fromDate = new Date(data?.value?.[0]);
            const toDate = new Date(data?.value?.[1]);
            switch (type) {
              case ComponentFilterType.Day:
              case ComponentFilterType.Date:
                this.dateRange = [fromDate, toDate];
                break;
              case ComponentFilterType.Month:
                this.monthRange = [fromDate, toDate];
                break;
              case ComponentFilterType.Year:
                this.yearRange = [fromDate, toDate];
                break;
            }
            this.datepickerType = type;

            this.onLoadFilter.emit({
              type: this.datepickerType,
              value: this.getDatepickerValue(),
              refresh: refresh,
            });
          } catch (error) {}
        }
      );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this._onReloadDataComponentSubjectEvent$.unsubscribe();
  }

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
        result?.[1]?.setHours(23, 59, 59, 999);
        break;
      case this.MONTH_PICKER:
        result = this.monthRange;
        if (result?.length > 1) {
          result[1] = new Date(
            result[1].getFullYear(),
            result[1].getMonth() + 1,
            0,
            23,
            59,
            59,
            999
          );
        }
        break;
      case this.YEAR_PICKER:
        result = this.yearRange;
        if (result?.length > 1) {
          result[1] = new Date(
            result[1].getFullYear() + 1,
            0,
            0,
            23,
            59,
            59,
            999
          );
        }
        break;
    }
    return result;
  }

  //#endregion
}
