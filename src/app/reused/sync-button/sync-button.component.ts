import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  OnInit,
  Output,
} from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { getUserFeature } from '@app/core/utils/user-params.util';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'sync-button',
  templateUrl: './sync-button.component.html',
  styleUrls: ['./sync-button.component.scss'],
  providers: [ConfirmationService],
})
export class SyncButtonComponent implements OnInit {
  @Output() onClick = new EventEmitter();

  userFeature = getUserFeature();

  isActive = false;
  header = 'Đồng bộ dữ liệu';
  message = 'Bạn có chắc chắn thực hiện đồng bộ dữ liệu không?';
  success = 'Đồng bộ thành công';

  constructor(
    private _confirmationService: ConfirmationService,
    private _translateService: TranslateService,
    private _toastService: ToastrService,
    private _location: Location,
    private _cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    const path = this._location.path(false);
    const syncButtons = this.userFeature?.useSyncButtons;
    const syncButton = syncButtons?.find(
      (syncButton) => syncButton.path === path
    );
    if (!syncButton) return;
    this.isActive = !!syncButton;
    this.header = syncButton.header ?? this.header;
    this.message = syncButton.message ?? this.message;
    this.success = syncButton.success ?? this.success;
    this._cdRef.detectChanges();
  }

  handleSync(event: Event) {
    this._confirmationService.confirm({
      target: event.target as EventTarget,
      message: this.message,
      header: this.header,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this._translateService.instant('global_submit'),
      rejectLabel: this._translateService.instant('global_cancel'),
      acceptIcon: 'none',
      rejectIcon: 'none',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        if (this.success) this._toastService.success(this.success);
        else this.onClick.emit();
      },
      reject: () => {},
    });
  }
}
