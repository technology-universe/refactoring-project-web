import { Component, OnInit } from '@angular/core';
import { LogService } from '../../../shared/services/log.service';
import { FileLogModel } from '../../../shared/models/log.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'tabs-file',
  templateUrl: './file.component.html',
  styleUrls: ['./file.component.scss']
})
export class FileComponent implements OnInit {

  data: FileLogModel[];

  //pagination
  page: number = 1;
  pageSize: number = 10;

  constructor(public logService: LogService, public toast: ToastrService, public translate: TranslateService) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(){
    this.data = this.logService.getFileLog();
  }

}
