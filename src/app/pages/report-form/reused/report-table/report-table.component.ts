import { Component, Input, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TreeModule } from 'primeng/tree';
import { EnterpriseReportTemplateModel, ObjDataTest, ObjField } from '../../shared/models/bp.model';

@Component({
  selector: 'app-report-table',
  templateUrl: './report-table.component.html',
  styleUrls: ['./report-table.component.scss']
})
export class ReportTableComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listProcesses: EnterpriseReportTemplateModel[] = [];
  isShowLoading: boolean = false;
  totalProcesses: number = 0;
  selectedAdmstrProcedSectorId: string = "";
  page: number;
  pageSize: number = 10;
  searchKey: string = "";
  sort: string = "asc";
  sortBy: string = "code";

  @Input() objectData : [];
  @Input() tmpDataList : EnterpriseReportTemplateModel[] = [];

  // objectData : ObjField[] = [
  //   {
  //     name:"Cot1",
  //     isShow:1
  //   },
  //   {
  //     name:"Cot2",
  //     isShow:1
  //   },
  //   {
  //     name:"Cot3",
  //     isShow:0
  //   },
  // ]


  objData : ObjDataTest [] = [
    {
      cot1 : "value1",
      cot2 : "value2",
      cot3 : "value3"
    }
  ]




  // tmpDataList : EnterpriseReportTemplateModel[] = [
  //   { "id": "0", "code": "0","name": "test","description": "test","dueDate": "string","status": "string"},
  //   { "id": "01", "code": "01","name": "test1","description": "test1","dueDate": "string1","status": "string1"},
  // ]

  loadData(){
    this.isShowLoading = false;
    this.listProcesses = this.tmpDataList;
    this.totalProcesses = 2;
  }





  constructor() { }

  ngOnInit(): void {
    // this.loadData(this.selectedAdmstrProcedSectorId, this.page, this.sort, this.sortBy, this.searchKey)
    // console.log(this.objectData);
    // console.log(this.tmpDataList);
    this.loadData();
  }

}
