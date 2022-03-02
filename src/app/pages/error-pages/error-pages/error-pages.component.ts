import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SystemRoutingEnum } from '@shared/enums/routing.enum';

@Component({
  selector: 'app-error-pages',
  templateUrl: './error-pages.component.html',
  styleUrls: ['./error-pages.component.scss']
})
export class ErrorPagesComponent implements OnInit {

  constructor(private route: Router) { }

  ngOnInit() {
  }

  back(){
    this.route.navigate([SystemRoutingEnum.HOME], {queryParams: {}}).then(() => {
      window.location.reload();
    });
  }
}
