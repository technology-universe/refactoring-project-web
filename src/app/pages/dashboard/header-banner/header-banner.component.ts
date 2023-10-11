import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  NgZone,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
} from '@angular/animations';
import { animate as PopmotionAnimate } from 'popmotion';
import styler, { Styler } from 'stylefire';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';
import { Subscription } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import {
  BsDaterangepickerContainerComponent,
  BsDaterangepickerDirective,
  BsLocaleService,
} from 'ngx-bootstrap/datepicker';
import { ComponentFilterType } from '@app/shared/enums/component-type.enum';
import { CalendarCellViewModel } from 'ngx-bootstrap/datepicker/models';
import { DatePipe } from '@angular/common';
import { DashboardModel } from '@app/shared/models/component.model';

@Component({
  selector: 'app-header-banner',
  templateUrl: './header-banner.component.html',
  styleUrls: ['./header-banner.component.scss'],
  providers: [DatePipe],
  animations: [
    trigger('fadeSlideInOut', [
      transition(':enter', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(30px)' }),
          stagger('50ms', [
            animate(
              '400ms cubic-bezier(0.17, 0.89, 0.24, 1.11)',
              style({ opacity: 1, transform: 'translateY(0)' })
            ),
          ]),
        ]),
      ]),
    ]),
  ],
})
export class HeaderBannerComponent implements OnInit {
  //#region Input, Output

  @ViewChild('dynamicIsland') dynamicIsland: ElementRef;

  @Output() onSubmit = new EventEmitter<any>();
  @Output() onLoadFilter = new EventEmitter<any>();

  @Input() size: string = 'md';
  @Input() listDashboard: DashboardModel[] = [];
  @Input() selectedDashboard: DashboardModel = {
    id: '',
    code: '',
    name: '--- Chọn bảng ---',
  } as DashboardModel;

  @HostListener('document:click', ['$event'])
  clickout(event) {
    const container = this.eRef.nativeElement.querySelector('.dynamic-island');
    if (!container?.contains(event.target)) {
      this.dynamicIslandIsOpen = false;
      this.resetValue();
      this.closeDynamicIsland().then(() => {});
    }
  }

  //#endregion

  //#region Constant

  readonly DATE_PICKER = 'date';
  readonly MONTH_PICKER = 'month';
  readonly YEAR_PICKER = 'year';

  //#endregion

  //#region Variable

  private styler: Styler;
  private defaultDimensions;
  private _onReloadDataComponentSubjectEvent$: Subscription;

  dynamicIslandIsOpen = false;

  today: Date;
  datepickerType: string;
  dateRange: Date[];
  monthRange: Date[];
  yearRange: Date[];

  oldDatepickerType: string;
  oldDateRange: Date[];
  oldMonthRange: Date[];
  oldYearRange: Date[];

  //#endregion

  //#region Constructor

  constructor(
    private ngZone: NgZone,
    private eRef: ElementRef,
    private _datePipe: DatePipe,
    private _localeService: BsLocaleService,
    private _pubSubService: PubSubService
  ) {
    this._localeService.use('vi');

    this.datepickerType = this.DATE_PICKER;
    this.oldDatepickerType = this.DATE_PICKER;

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
    this.oldDateRange = this.dateRange;
    this.monthRange = [
      new Date(this.today.getFullYear(), 0, 1),
      new Date(this.today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];
    this.oldMonthRange = this.monthRange;
    this.yearRange = [
      new Date(this.today.getFullYear() - 1, 0, 1),
      new Date(this.today.getFullYear() + 1, 0, 0, 23, 59, 59, 999),
    ];
    this.oldYearRange = this.yearRange;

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
                this.oldDateRange = [fromDate, toDate];
                break;
              case ComponentFilterType.Month:
                this.monthRange = [fromDate, toDate];
                this.oldMonthRange = [fromDate, toDate];
                break;
              case ComponentFilterType.Year:
                this.yearRange = [fromDate, toDate];
                this.oldYearRange = [fromDate, toDate];
                break;
            }
            this.datepickerType = type;
            this.oldDatepickerType = type;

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

  ngAfterViewInit(): void {
    this.styler = styler(this.dynamicIsland.nativeElement);
    this.defaultDimensions = {
      borderRadius: this.styler.get('borderRadius'),
      width: this.styler.get('width'),
      height: this.styler.get('height'),
    };
  }

  ngOnDestroy(): void {
    this._onReloadDataComponentSubjectEvent$.unsubscribe();
  }

  //#endregion

  //#region Event

  handleToggleDynamicIsland($event) {
    const dynamicIslandContainer = $event as HTMLElement;

    const customStyler = styler(dynamicIslandContainer);
    const customDimensions = {
      borderRadius: 25,
      width: customStyler.get('width') > 400 ? 400 : customStyler.get('width'),
      height: 273,
    };

    if (this.dynamicIslandIsOpen) {
      this.dynamicIslandIsOpen = false;
      this.resetValue();
      this.closeDynamicIsland().then(() => {});
    } else {
      this.openDynamicIsland(customDimensions).then(() => {
        this.dynamicIslandIsOpen = true;
      });
    }
  }

  handleSubmit($event) {
    $event.stopPropagation();
    const data = {
      selectedDashboard: this.selectedDashboard,
    };
    if (this.datepickerType) {
      data['timeRange'] = {
        type: this.datepickerType,
        value: this.getDatepickerValue(),
      };
    }
    this.onSubmit.emit(data);
    this.dynamicIslandIsOpen = false;
    this.updateValue();
    this.closeDynamicIsland().then(() => {});
  }

  handleSelectDashboard($event) {
    this.selectedDashboard = $event.data as DashboardModel;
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

  openDynamicIsland(customDimensions): Promise<void> {
    return new Promise<void>((resolve) => {
      this.ngZone.runOutsideAngular(() => {
        PopmotionAnimate({
          from: JSON.stringify(this.defaultDimensions),
          // to: JSON.stringify({ borderRadius: 25, width: 400, height: 150 }),
          to: JSON.stringify(customDimensions),
          duration: 600,
          type: 'spring',
          onUpdate: (latest) => {
            const latestFormatted = JSON.parse(latest);
            this.styler.set(
              'borderRadius',
              `${latestFormatted.borderRadius}px`
            );
            this.styler.set('width', `${latestFormatted.width}px`);
            this.styler.set('height', `${latestFormatted.height}px`);
          },
          onComplete: () => {
            resolve();
          },
        });
      });
    });
  }

  closeDynamicIsland(): Promise<void> {
    return new Promise<void>((resolve) => {
      this.ngZone.runOutsideAngular(() => {
        PopmotionAnimate({
          from: JSON.stringify({
            borderRadius: this.styler.get('borderRadius'),
            width: this.styler.get('width'),
            height: this.styler.get('height'),
          }),
          to: JSON.stringify(this.defaultDimensions),
          duration: 600,
          type: 'spring',
          onUpdate: (latest) => {
            const latestFormatted = JSON.parse(latest);
            this.styler.set(
              'borderRadius',
              `${latestFormatted.borderRadius}px`
            );
            this.styler.set('width', `${latestFormatted.width}px`);
            this.styler.set('height', `${latestFormatted.height}px`);
          },
          onComplete: () => {
            resolve();
          },
        });
      });
    });
  }

  isDisabled() {
    return (
      !this.selectedDashboard?.code ||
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

  renderDatepickerValue() {
    const format =
      this.datepickerType === this.DATE_PICKER
        ? 'dd-MM-yyyy'
        : this.datepickerType === this.MONTH_PICKER
        ? 'MM-yyyy'
        : this.datepickerType === this.YEAR_PICKER
        ? 'yyyy'
        : '';
    const value = this.getDatepickerValue();
    const result =
      '<strong>' +
      this._datePipe.transform(value?.[0], format) +
      '</strong>' +
      ' - ' +
      '<strong>' +
      this._datePipe.transform(value?.[1], format) +
      '</strong>';
    return result;
  }

  resetValue() {
    this.datepickerType = this.oldDatepickerType;
    this.dateRange = this.oldDateRange;
    this.monthRange = this.oldMonthRange;
    this.yearRange = this.oldYearRange;
  }

  updateValue() {
    this.oldDatepickerType = this.datepickerType;
    this.oldDateRange = this.dateRange;
    this.oldMonthRange = this.monthRange;
    this.oldYearRange = this.yearRange;
  }

  //#endregion
}
