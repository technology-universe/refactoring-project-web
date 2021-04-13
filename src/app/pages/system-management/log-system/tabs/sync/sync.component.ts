import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { SyncLogModel } from '../../../shared/models/log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'tabs-sync',
  templateUrl: './sync.component.html',
  styleUrls: ['./sync.component.scss']
})
export class SyncComponent implements OnInit {

  data: SyncLogModel[];

  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.logService.getSyncLog();
  }

}
