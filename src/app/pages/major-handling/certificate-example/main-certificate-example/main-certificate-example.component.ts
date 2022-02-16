import { Component, OnInit } from '@angular/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'app-main-certificate-example',
  templateUrl: './main-certificate-example.component.html',
  styleUrls: ['./main-certificate-example.component.scss']
})
export class MainCertificateExampleComponent implements OnInit {
  totalDocs:number;
  listCertificate:any[]=[];
  pageSize:number;
  page:number;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  constructor() { }

  ngOnInit(): void {
  }
  changePage($event){

  }

}
