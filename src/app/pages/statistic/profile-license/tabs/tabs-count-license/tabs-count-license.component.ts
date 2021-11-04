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
  title:string;
  // modelCode: any;
  show: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  @Input() 
  get dataTable(): any { return this._dataTable; }
  set dataTable(dataTable: any) {
    if(dataTable != null){
      this.dataTableGenerateAll= dataTable.table;
      this.objectData = dataTable.objectKey;
      this.title= dataTable.title;
      this.show=true;

    }
    if(dataTable == null){
      this.dataTableGenerateAll = [];
      this.objectData = [];
      this.title='';
      this.show=false;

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
  saveExcel() {
    console.log(this.dataTableGenerateAll)
    this.statistictService.generateExcel(this.title,this.objectData,this.dataTableGenerateAll)
  }
}
