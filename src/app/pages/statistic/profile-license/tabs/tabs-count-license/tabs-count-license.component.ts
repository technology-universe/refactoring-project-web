import { Component, OnInit } from '@angular/core';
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
  modelCode: any;
  show: boolean = false;
  constructor(
    public statistictService: ReportService,
    public toast: ToastrService,
  ) { }

  ngOnInit(): void {
  }
  saveExcel() {
    
  }
}
