import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss'],
})
export class PreviewComponent implements OnInit {
  //#region Input, Output

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  dashboardId: string = '';

  //#endregion

  //#region Constructor

  constructor(
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _routerService: Router
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dashboardId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Event

  handleBack($event) {
    this._back();
  }

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  private _back() {
    // this._basicService.backToPreviousPage('dashboard/list');
    this._routerService.navigate(['dashboard/list'], { queryParams: {} });
  }

  //#endregion
}
