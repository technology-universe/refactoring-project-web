import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { SystemLogModel } from '../../../shared/models/log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'tabs-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {

  data: SystemLogModel[];

  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.logService.getSystemLog();
  }

}
