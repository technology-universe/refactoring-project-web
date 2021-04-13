import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { DatabaseLogModel } from '../../../shared/models/log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'tabs-database',
  templateUrl: './database.component.html',
  styleUrls: ['./database.component.scss']
})
export class DatabaseComponent implements OnInit {

  data: DatabaseLogModel[];

  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.logService.getDatabaseLog();
  }

}
