import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';
import { isBNH } from '@app/core/lib/check-province-code';

@Component({
  selector: 'app-tabs-count-license',
  templateUrl: './tabs-count-license.component.html',
  styleUrls: ['./tabs-count-license.component.scss']
})
export class TabsCountLicenseComponent implements OnInit {

  //#region Input, Output

  @Output() onViewDetailStatistic = new EventEmitter<any>();
  @Input()
  get dataTable(): any { return this._dataTable; }
  set dataTable(dataTable: any) {
    if (dataTable != null) {
      this.fullData = dataTable.fullData;
      this.dataTableGenerateAll = dataTable.table;
      this.objectData = dataTable.objectKey;
      this.title = dataTable.title;
      this.show = true;
      this.static = dataTable.static;
      this.type = dataTable.type;
    }
    if (dataTable == null) {
      this.dataTableGenerateAll = [];
      this.objectData = [];
      this.title = '';
      this.show = false;
    }
  }

  //#endregion

  //#region Const

  readonly isBNH = isBNH;

  //#endregion

  //#region Variable

  private _dataTable = null;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false, suppressScrollY: false };

  show: boolean = false;
  fullData = [];
  dataTableGenerateAll = [];
  objectData = [];
  title: string;
  static: any;
  type: string;

  //#endregion

  //#region Constructor

  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
  }

  //#endregion

  //#region Event

  handleViewDetailStatistic(item) {
    this.onViewDetailStatistic.emit(item);
  }

  async saveExcel() {
    let typeExport = await this.checkTypeExport();
    this.statistictService.exportExcelPB(this.static, typeExport).subscribe(res => {

      var file = new File([res], 'excel.xlsx', { type: res.type });
      const url = window.URL.createObjectURL(file);

      var link = document.createElement('a');
      link.href = url;
      link.download = this.title;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();
      }, 100)
    });
  }

  async saveWord() {
    let typeExport = await this.checkTypeExport();
    this.statistictService.exportWordPB(this.static, typeExport).subscribe(res => {

      var file = new File([res], 'word.docx', { type: res.type });
      const url = window.URL.createObjectURL(file);

      var link = document.createElement('a');
      link.href = url;
      link.download = this.title;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();
      }, 100)
    });
  }

  async savePDF() {
    let typeExport = await this.checkTypeExport();
    this.statistictService.exportPDFPB(this.static, typeExport).subscribe(res => {

      var file = new File([res], 'pdf.pdf', { type: res.type });
      const url = window.URL.createObjectURL(file);

      var link = document.createElement('a');
      link.href = url;
      link.download = this.title;

      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.remove();
      }, 100)
    });
  }

  //#endregion

  //#region Method

  checkTypeExport() {
    if (this.type == 'HS') {
      return "StatisticPBDoc"
    }
    if (this.type == 'GP') {
      return "StatisticPBCert"
    }
  }

  getDataByIndex(data: any, index: number) {
    return data?.[index];
  }

  //#endregion
}
