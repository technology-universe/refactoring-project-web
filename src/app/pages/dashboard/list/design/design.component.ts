import { Component, OnInit, ViewChild } from '@angular/core';
import { ConfigurationModalComponent } from './configuration-modal/configuration-modal.component';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-design',
  templateUrl: './design.component.html',
  styleUrls: ['./design.component.scss'],
})
export class DesignComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfigurationModalComponent)

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable
  
  _createModal: ConfigurationModalComponent;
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

  handleCreateSubmit($event) {}
  handleUpdateSubmit($event) {}

  handleOpenCreateModal() {
    const modalTitle = 'Tạo mới đối tượng Dashboard';
    const title = '';
    const subTitle = '';
    this._createModal.open(modalTitle, title, subTitle, '');
  }

  handleOpenUpdateModal(item) {
    const modalTitle = 'Chỉnh sửa đối tượng Dashboard';
    const title = '';
    const subTitle = '';
    this._createModal.open(modalTitle, title, subTitle, item.id, item);
  }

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
