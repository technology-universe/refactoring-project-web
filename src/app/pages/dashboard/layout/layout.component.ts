import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { AuthService } from '@app/core/services/auth/auth.service';
import { DashboardService } from '@app/core/services/dashboard/dashboard.service';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { ConfirmModalComponent } from '@app/reused/confirm-modal/confirm-modal.component';
import { ComponentModel } from '@app/shared/models/component.model';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) deleteModal;

  @Input() isConfiguration: boolean;
  @Input() set dashboardId(value: string) {
    this._dashboardId = value;
  }
  get dashboardId(): string {
    return this._dashboardId ?? '';
  }
  @Input() set dashboardCode(value: string) {
    this._dashboardCode = value;
  }
  get dashboardCode(): string {
    return this._dashboardCode ?? '';
  }
  @Input() filterCondition: any;

  @Output() onEdit = new EventEmitter<object>();

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  private _dashboardId: string = '';
  private _dashboardCode: string = '';
  private _onReloadRemoteListComponentSubjectEvent$: Subscription;

  numLgLevel = 3;
  numMdLevel = 4;
  numSmLevel = 6;
  numLevel = 12;
  data: ComponentModel[] = [];
  loading = false;

  // Delete Modal
  public title: string;
  public subTitle: string;
  public modalType: string;

  //#endregion

  //#region Constructor

  constructor(
    private _pubSubService: PubSubService,
    private _authService: AuthService,
    private _toastrService: ToastrService,
    private _translateService: TranslateService,
    private _dashboardService: DashboardService
  ) {
    this._onReloadRemoteListComponentSubjectEvent$ =
      this._pubSubService.onReloadRemoteListComponentSubjectEvent.subscribe(
        (dashboard) => {
          this.dashboardCode = dashboard?.code ?? this.dashboardCode;
          this._getListComponent();
        }
      );
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._getListComponent();
  }

  ngOnDestroy(): void {
    this._onReloadRemoteListComponentSubjectEvent$.unsubscribe();
  }

  //#endregion

  //#region Event

  handleEdit($event) {
    const component = $event;
    this.onEdit.emit(component);
  }

  handleDelete($event) {
    const component = $event as ComponentModel;
    this.title = 'Xác nhận xóa đối tượng';
    this.subTitle = 'Tiến hành xóa đối tượng [' + component.name + ']';
    this.modalType = 'delete';
    this.deleteModal.open(component);
  }

  handleSubmitDelete($event) {
    this.deleteModal.close();
    const component = $event;
    this._dashboardService.deleteComponent(component.id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(
            this._translateService.instant('global_delete_success')
          );
          this._getListComponent();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Data

  private _getListComponent() {
    this.data = [];
    this.loading = true;
    if (!this.dashboardCode) return;
    this._dashboardService
      .getListComponent('', this.dashboardCode, 'seq', 'asc')
      .subscribe(
        (rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.data = result.data;
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        },
        (error) => {
          this._toastrService.error(error.message);
        },
        () => {
          this.loading = false;
        }
      );
  }

  //#endregion

  //#region Method

  calcWidthSize(type, sizeCode) {
    const size = Number(sizeCode) ?? 1;
    return type * size > 12 ? 12 : type * size;
  }

  calcHeightSize(type, sizeCode) {
    const size = Number(sizeCode) ?? 1;
    return type * size;
  }

  convertSizeCodeToSize(sizeCode) {
    const size = Number(sizeCode) ?? 1;
    return size;
  }

  //#endregion
}
