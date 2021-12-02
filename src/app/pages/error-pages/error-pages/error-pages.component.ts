import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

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
    this.route.navigate(['data-management/maps'], {queryParams: {}}).then(() => {
      window.location.reload();
    });
  }
}
