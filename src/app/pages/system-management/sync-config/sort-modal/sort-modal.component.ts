import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from '@angular/core';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DateLib } from '@core/lib/date';

@Component({
  selector: 'log-filter-modal',
  templateUrl: './sort-modal.component.html',
  styleUrls: ['./sort-modal.component.scss'],
})
export class SortModalComponent implements OnInit {
  @Output() onFilter = new EventEmitter<object>();
  @Input() size: string;

  @ViewChild('filterLogModal') modal: any;
  closeResult: string;
  modalReference: NgbModalRef;

  currentFilterMode: string = 'weekly';
  fromDate: string = '';
  toDate: string = '';
  selectboxTitle: string = 'log_system-selectbox_all_data';

  constructor(
    public authService: AuthService,
    public toast: ToastrService,
    public translate: TranslateService,
    private modalService: NgbModal
  ) {
    if (!this.size) this.size = 'md'; //size: sm, md, lg
  }

  ngOnInit(): void {}

  clickLink() {
    //check mode -> set from & toDate -> return
    if (this.toDate < this.fromDate) {
      this.toast.error(
        this.translate.instant('log_system-filter_date2date_error')
      );
    } else {
      const returnData = {
        isFilter: true,
        mode: this.currentFilterMode,
        fromDate: this.fromDate,
        toDate: this.toDate,
      };
      this.onFilter.emit(returnData);
    }
  }

  handleClearFilter() {
    this.close();
    const returnData = {
      isFilter: false,
      mode: 'week',
      fromDate: DateLib.beforeToDate(7, 'YYYYMMDD'),
      toDate: DateLib.afterToDate(1, 'YYYYMMDD'),
    };
    this.onFilter.emit(returnData);
  }

  open(currentMode: string, fromDate: string, toDate: string) {
    this.modalReference = this.modalService.open(this.modal, {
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
    this.currentFilterMode = currentMode;
    this.fromDate = fromDate;
    this.toDate = toDate;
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

  checkMode(mode: string) {
    if (this.currentFilterMode == mode) return true;
    else return false;
  }

  onChangeMode(mode: string) {
    this.currentFilterMode = mode;
    if (this.currentFilterMode === 'week') {
      this.fromDate = DateLib.beforeToDate(7, 'YYYYMMDD');
      this.toDate = DateLib.afterToDate(1, 'YYYYMMDD');
    }
    if (this.currentFilterMode === 'month') {
      this.fromDate = DateLib.beforeToDate(30, 'YYYYMMDD');
      this.toDate = DateLib.afterToDate(1, 'YYYYMMDD');
    }
  }
}
