import { Component, Input, OnInit } from '@angular/core';
import { inspectionReportApi } from '../../shared/models/models';

@Component({
  selector: 'report-detail-inspection',
  templateUrl: './report-detail-inspection.component.html',
  styleUrls: ['./report-detail-inspection.component.scss'],
})
export class ReportDetailInspectionComponent implements OnInit {
  //#region Input, Output

  @Input()
  get dataInspection(): inspectionReportApi[] {
    return this._data;
  }
  set dataInspection(data: inspectionReportApi[]) {
    if (data != null) {
      this._data = data;
      this.outData = data;
    }
    if (data == null) {
      this._data = null;
      this.outData = null;
    }
  }
  @Input()
  get year(): number {
    return this._selectionYear;
  }
  set year(data: number) {
    this._selectionYear = data;
    this.selectionYear = this._selectionYear;
  }

  //#endregion

  //#region Const

  readonly COUNT_DATA_ID = 'countData';
  readonly CHART_ID = 'chart';
  readonly DATA_TABLE_ID = 'dataTable';

  //#endregion

  //#region Variable
  private _data: any = null;
  private _selectionYear: number;
  selectionYear;
  activeTab: string;
  outData: inspectionReportApi[] = null;
  //#endregion

  ngOnInit(): void {}

  //#region Event

  handleTabChange(event) {
    this.activeTab = event.nextId;
  }

  //#endregion
}
