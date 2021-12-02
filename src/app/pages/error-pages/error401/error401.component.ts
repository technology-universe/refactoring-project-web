import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-error401',
  templateUrl: './error401.component.html',
  styleUrls: ['./error401.component.scss']
})
export class Error401Component implements OnInit {

  constructor(private route: Router) { }

  ngOnInit(): void {
  }

  back(){
    this.route.navigate(['data-management/maps'], {queryParams: {}}).then(() => {
      window.location.reload();
    });
  }

}
