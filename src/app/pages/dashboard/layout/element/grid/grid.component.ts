import { Component, Input, OnInit } from '@angular/core';
import { ComponentModel } from '@app/shared/models/component.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-grid',
  templateUrl: './grid.component.html',
  styleUrls: ['./grid.component.scss'],
})
export class GridComponent implements OnInit {
  //#region Input, Output

  @Input() data: ComponentModel;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = {
    suppressScrollX: false,
  };
  page = 1;
  pageSize = 10;
  totalDocs = 0;
  listData: any = [];
  title = '';
  subTitle = '';
  searchKey = '';

  //#endregion

  //#region Constructor

  constructor() {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    this._loadData();
  }

  //#endregion

  //#region Event

  handleGoToCreatePage() {
  }

  handleGoToEditPage($event) {
  }

  handleGoToPreviewPage($event) {
  }

  handleOpenDeleteModal($event) {}

  changePage($event) {}

  deleteData($event) {}

  search($event) {}

  //#endregion

  //#region Data

  private _loadData() {
    this.listData = [
      {
        id: 'dashboard1',
        code: 'dashboard1',
        name: 'Dashboard 1',
        role: {
          code: 'role1',
          name: 'Nhóm quyền 1',
        },
      },
      {
        id: 'dashboard2',
        code: 'dashboard2',
        name: 'Dashboard 2',
        role: {
          code: 'role2',
          name: 'Nhóm quyền 2',
        },
      },

      {
        id: 'dashboard3',
        code: 'dashboard3',
        name: 'Dashboard 3',
        role: {
          code: 'role3',
          name: 'Nhóm quyền 3',
        },
      },
    ];
    this.totalDocs = this.listData.length;
  }

  //#endregion

  //#region Method

  calcOrderNum(index: number) {
    return this.pageSize * (this.page - 1) + (index + 1);
  }

  //#endregion
}
