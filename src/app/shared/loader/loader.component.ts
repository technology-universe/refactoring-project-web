import { HttpClient } from '@angular/common/http';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { LoaderService } from '@app/core/services/loader/loader.service';
import { environment } from '@env/environment';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class LoaderComponent implements OnInit {
  private _isLoading: Subject<boolean> = this._loaderService.isLoading;

  readonly INFORMATION = environment.INFORMATION;

  // title: string = 'Đang tải...';
  title: string = '';
  iconLoading: string = this.INFORMATION.INFO_LOGO;
  defaultIconLoading: string = '/assets/images/icons/loading-icon.png';
  base64String: string = '';
  defaultBase64String: string =
    'data:image/png;base64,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';

  constructor(
    private _loaderService: LoaderService,
    private _spinnerService: NgxSpinnerService,
    private _httpClient: HttpClient,
    private _basicService: BasicService
  ) {}

  ngOnInit(): void {
    const browserType = this._basicService.detectBrowser();
    if (browserType.startsWith('Firefox')) {
      this.base64String = this.iconLoading;
      this.defaultBase64String = this.defaultIconLoading;
    } else {
      this._loadDefaultImage();
    }

    this._isLoading.subscribe((response) => {
      if (response) {
        this._spinnerService.show();
      } else {
        this._spinnerService.hide();
      }
    });
  }

  private _loadDefaultImage() {
    this._httpClient
      .get(this.defaultIconLoading, { responseType: 'blob' })
      .subscribe(
        (data) => {
          const blob = data as Blob;
          if (!blob) return;
          const reader = new FileReader();
          reader.onload = (event: any) => {
            this.defaultBase64String = event.target.result;
          };
        },
        (error) => {},
        () => {
          this._loadImage();
        }
      );
  }

  private _loadImage() {
    this._httpClient
      .get(this.iconLoading, { responseType: 'blob' })
      .pipe(
        catchError((error, data) => {
          this.base64String = this.defaultBase64String;
          return error;
        })
      )
      .subscribe((data) => {
        const blob = data as Blob;
        if (!blob) {
          this.base64String = this.defaultBase64String;
          return;
        }
        const reader = new FileReader();
        const binaryString = reader.readAsDataURL(blob);
        reader.onload = (event: any) => {
          this.base64String = event.target.result;
        };
        reader.onerror = (event: any) => {
          this.base64String = this.defaultBase64String;
        };
      });
  }
}
