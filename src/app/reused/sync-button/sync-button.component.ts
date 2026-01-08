import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { getUserFeature } from '@app/core/utils/user-params.util';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';

@Component({
  selector: 'sync-button',
  templateUrl: './sync-button.component.html',
  styleUrls: ['./sync-button.component.scss'],
  providers: [ConfirmationService],
})
export class SyncButtonComponent implements OnInit {
  @Input() objClassCode: string;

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
    private _cdRef: ChangeDetectorRef,
    private _httpClient: HttpClient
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
        if (this.success) {
          this._toastService.success(this.success);
          this.submitSync();
        } else this.onClick.emit();
      },
      reject: () => {},
    });
  }

  submitSync() {
    const url =
      environment.CAT_API_URL + 'Synchronization/' + this.objClassCode;
    this._httpClient.get(url).subscribe();
  }
}
