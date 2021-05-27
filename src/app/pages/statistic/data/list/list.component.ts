import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ReportService } from '../../shared/services/report.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { BasicService } from '@core/services/basic/basic.service';

@Component({
  selector: 'app-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  showingData: any[] = [];
  allData: any[] = [];
  //pagination
  page: number = 1;
  pageSize: number = 10;
  searchKey: string = "";
  selectedStatsId: string = ""

  constructor(private routerService: Router, public activatedRoute: ActivatedRoute, public reportService:ReportService,
    public toast: ToastrService, public translate: TranslateService, public basicService: BasicService) { 

    }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.showingData = [
      {
        id: "1",
        name: "Báo cáo 1"
      },
      {
        id: "2",
        name: "Báo cáo 2"
      }
    ];
    this.allData = [
      {
        id: "1",
        name: "Báo cáo 1"
      },
      {
        id: "2",
        name: "Báo cáo 2"
      }
    ];
  }

  search($event){
    console.log($event)
  }

  changePage($event){
    console.log($event)
  }

  onSelect(stats: any){
    console.log(stats)
    this.selectedStatsId = stats.id;
  }

}
