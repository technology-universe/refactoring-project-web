import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  activeTab: string;

  constructor(
    private routerService: Router,
    public activatedRoute: ActivatedRoute,
  ) {
    // console.log(this.activatedRoute.snapshot);
    
  }
  ngOnInit(): void {
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
  }
  checkUrl() {
    let url = this.routerService.url;
    console.log(url)

    url = url.replace('/major-handling/', "");
    url = url.replace('-', "_");

    let arr = url.split('?');

    // this.baseStepCode = arr[0].toUpperCase();
  }
  back() {
    window.history.back();
    // this.routerService.navigate(['major-handling/document-management'], { queryParams: {} });
  }

}
