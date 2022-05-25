import { Component, OnInit } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'app-provide-report',
  templateUrl: './provide-report.component.html',
  styleUrls: ['./provide-report.component.scss']
})
export class ProvideReportComponent implements OnInit {

  constructor(
    private basicService: BasicService,
  ) { }

  ngOnInit(): void {
  }

  back() {
    this.basicService.backToPreviousPage(`report-form/publication`);
}

}
