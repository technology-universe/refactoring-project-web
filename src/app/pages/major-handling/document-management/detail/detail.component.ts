import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  activeTab: string;

  constructor(
    private routerService: Router,
    
  ) {

   }

  ngOnInit(): void {
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
  }
  back() {
    this.routerService.navigate(['major-handling/document-management'], { queryParams: {} });
    
  }

}
