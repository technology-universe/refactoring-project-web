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
import { NotificationService } from '@core/services/notification/notification.service';
import { ApiReturnModel, ListPagingModel } from '@shared/models/global.model';
import { NotificationLogModel } from '../models/notification.model';
import { AuthService } from '@core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ModalSize } from '../enums/modal-size.enum';
@Component({
  selector: 'notification-center',
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss'],
})
export class NotificationCenterComponent implements OnInit {
  //#region Binding

  @ViewChild('notificationCenterModal') modal: any;

  @Output() onRead = new EventEmitter<object>();

  @Input() centerPage: boolean = false;
  @Input() size: string = ModalSize.MD; //size: sm, md, lg

  //#endregion

  //#region Services

  //#endregion

  //#region Constants

  //#endregion

  //#region Variables

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  showingNotification: NotificationLogModel[] = [];
  totalNotifications: number = 0;

  closeResult: string;
  modalReference: NgbModalRef;

  page: number = 1;
  isRead = '';

  //#endregion

  //#region Constructor

  constructor(
    private modalService: NgbModal,
    private readonly notificationService: NotificationService,
    private authService: AuthService,
    private toast: ToastrService
  ) {}

  //#endregion

  //#region Hooks

  ngOnInit(): void {}

  //#endregion

  //#region Events

  handleChangePage($event) {
    this.page = $event as number;
    this._loadData(this.page);
  }

  handleUpdateStatusAll() {
    this._submitReadAll();
  }

  handleUpdateStatus(notification: NotificationLogModel) {
    this._submitRead(notification);
  }

  handleChangeReadMode($event: string) {
    this.page = 1;
    this._loadData(this.page);
  }

  //#endregion

  //#region Remote

  private _loadData(page: number) {
    this.notificationService
      .getListPagingCurrentUserNotificationLog(page, this.isRead)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            let data = result.data as ListPagingModel;
            this.totalNotifications = data.totalElements;
            this.showingNotification = data.content;
            if (
              this.totalNotifications > 0 &&
              this.showingNotification.length == 0
            ) {
              this.page = data.totalPages;
              this._loadData(this.page);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  private _submitRead(notification: NotificationLogModel) {
    this.notificationService.readNotificationLog(notification.id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._loadData(this.page);
          this.onRead.emit();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  private _submitReadAll() {
    this.notificationService.readAllNotificationLog().subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._loadData(this.page);
          this.onRead.emit();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#endregion

  //#region Operators

  open() {
    this.modalReference = this.modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: this.centerPage,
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
    this.page = 1;
    this.isRead = '';
    this._loadData(this.page);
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

  //#endregion
}
