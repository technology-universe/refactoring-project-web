import { Component, Input, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { ReportService } from '../../../shared/services/report.service';

@Component({
  selector: 'app-tabs-count-license',
  templateUrl: './tabs-count-license.component.html',
  styleUrls: ['./tabs-count-license.component.scss']
})
export class TabsCountLicenseComponent implements OnInit {

  dataTableGenerateAll = [];
  objectData = [];
  title: string;
  static: any;
  type: string;
  // modelCode: any;
  show: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  @Input()
  get dataTable(): any { return this._dataTable; }
  set dataTable(dataTable: any) {
    if (dataTable != null) {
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
  private _dataTable = null;
  // dataTable:any;
  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  ngOnInit(): void {
  }
  checkTypeExport(){
    if (this.type == 'HS') {
      return "StatisticPBDoc"
    }
    if (this.type == 'GP') {
      return "StatisticPBCert"
    }
  }
  async saveExcel() {
    let typeExport = await this.checkTypeExport();
    try {
      this.statistictService.exportExcelPB(this.static,typeExport).subscribe(res => {

        var file = new File([res], 'excel.xlsx', { type: res.type });
        const url = window.URL.createObjectURL(file);
        // window.open(url);

        var link = document.createElement('a');
        link.href = url;
        link.download = this.title;

        link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));


        setTimeout(() => {
          window.URL.revokeObjectURL(url);
          link.remove();

        }, 100
        )
      });
    } catch (error) {
      this.toast.error(error.statusText);
    }
  }
}
