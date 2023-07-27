import { Component, OnInit } from '@angular/core';
import { LoaderService } from '@app/core/services/loader.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html',
  styleUrls: ['./loader.component.scss'],
})
export class LoaderComponent implements OnInit {
  private _isLoading: Subject<boolean> = this.loaderService.isLoading;

  // title: string = 'Đang tải...';
  title: string = '';

  constructor(
    private loaderService: LoaderService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this._isLoading.subscribe(response => {
      if (response) {
        this.spinner.show();
      } else {
        this.spinner.hide();
      }
    })
  }
}
