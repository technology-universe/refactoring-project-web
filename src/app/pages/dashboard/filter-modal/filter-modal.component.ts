import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  ModalDismissReasons,
  NgbCalendar,
  NgbDate,
  NgbDateParserFormatter,
  NgbInputDatepicker,
  NgbModal,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { GroupPermissionModel } from '@app/shared/models/user-permission.model';

@Component({
  selector: 'filter-modal',
  templateUrl: './filter-modal.component.html',
  styleUrls: ['./filter-modal.component.scss'],
})
export class FilterModalComponent implements OnInit {
  //#region Input, Output

  @ViewChild('multiUploadFileModal') modalLicense: any;
  @Output() onSubmit = new EventEmitter<any>();
  @Input() size: string = 'md';

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  hoveredMonth: NgbDate | null = null;

  fromMonth: NgbDate | null;
  toMonth: NgbDate | null;

  modalReference: NgbModalRef;
  closeResult: string;

  listPermissionGroup: GroupPermissionModel[] = [];
  selectedPermissionGroup: GroupPermissionModel;
  startDate: Date;
  endDate: Date;
  startMonth: Date;
  endMonth: Date;

  modalTitle: string;
  subTitle: string;
  inputValue: string = '';
  selectedMonth: Date;
  selectedYear: Date;

  //#endregion

  //#region Constructor

  constructor(
    private _modalService: NgbModal,
    private _calendar: NgbCalendar,
    public formatter: NgbDateParserFormatter
  ) {
    this.fromMonth = _calendar.getToday();
    this.toMonth = _calendar.getNext(_calendar.getToday(), 'd', 10);
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this.selectedPermissionGroup = {
      id: '',
      code: '',
      name: '--- Chọn nhóm quyền ---',
    } as GroupPermissionModel;

    const today = new Date();
    this.endDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    this.startDate = new Date(
      today.getFullYear() - 1,
      today.getMonth(),
      today.getDate()
    );

    this.endMonth = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    this.startMonth = new Date(
      today.getFullYear() - 1,
      today.getMonth(),
      today.getDate()
    );
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const data = {
      selectedPermissionGroup: this.selectedPermissionGroup,
      endDate: this.endDate,
      startDate: this.startDate,
    };
    this.onSubmit.emit(data);
    this.close();
  }

  handleSelectPermissionGroup($event) {
    this.selectedPermissionGroup = $event.data as GroupPermissionModel;
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  open(modalTitle, title = '', subTitle = '', data = null) {
    this.listPermissionGroup = data;
    this.modalTitle = modalTitle;
    this.subTitle = subTitle;
    this.modalReference = this._modalService.open(this.modalLicense, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  close() {
    this.modalReference.close();
  }

  isDisabled() {
    return (
      !this.selectedPermissionGroup?.code || !this.startDate || !this.endDate
    );
  }

  onDateSelection(date: NgbDate, datepicker: NgbInputDatepicker) {
    if (!this.fromMonth && !this.toMonth) {
      this.fromMonth = date;
    } else if (
      this.fromMonth &&
      !this.toMonth &&
      date &&
      date.after(this.fromMonth)
    ) {
      this.toMonth = date;
    } else {
      this.toMonth = null;
      this.fromMonth = date;
    }

    if (this.fromMonth && this.toMonth) {
      datepicker.close();
    }
  }

  isHovered(date: NgbDate) {
    return (
      this.fromMonth &&
      !this.toMonth &&
      this.hoveredMonth &&
      date.after(this.fromMonth) &&
      date.before(this.hoveredMonth)
    );
  }

  isInside(date: NgbDate) {
    return this.toMonth && date.after(this.fromMonth) && date.before(this.toMonth);
  }

  isRange(date: NgbDate) {
    return (
      date.equals(this.fromMonth) ||
      (this.toMonth && date.equals(this.toMonth)) ||
      this.isInside(date) ||
      this.isHovered(date)
    );
  }

  validateInput(currentValue: NgbDate | null, input: string): NgbDate | null {
    const parsed = this.formatter.parse(input);
    return parsed && this._calendar.isValid(NgbDate.from(parsed))
      ? NgbDate.from(parsed)
      : currentValue;
  }

  //#endregion
}
