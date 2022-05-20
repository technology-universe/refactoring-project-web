import { Component, OnInit } from '@angular/core';
import { EnterpriseReportTemplateModel } from '../../shared/models/bp.model';

@Component({
  selector: 'app-report-table',
  templateUrl: './report-table.component.html',
  styleUrls: ['./report-table.component.scss']
})
export class ReportTableComponent implements OnInit {

  listProcesses: EnterpriseReportTemplateModel[] = [];
  isShowLoading: boolean = false;
  totalProcesses: number = 0;
  selectedAdmstrProcedSectorId: string = "";
  page: number;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "code";


  tmpDataList : EnterpriseReportTemplateModel[] = [
    { "id": "0", "code": "0","name": "test","description": "test","dueDate": "string","status": "string"},
    { "id": "01", "code": "01","name": "test1","description": "test1","dueDate": "string1","status": "string1"},
  ]

  loadData(admstrProcedSectorId:string, page: number, sort: string, sortBy:string, searchKey: string){
    this.isShowLoading = false;
    this.listProcesses = this.tmpDataList;
    this.totalProcesses = 2;
  }





  constructor() { }

  ngOnInit(): void {
    this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey)

  }

}
