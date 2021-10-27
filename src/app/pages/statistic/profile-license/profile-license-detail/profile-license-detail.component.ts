import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'profile-license-detail',
  templateUrl: './profile-license-detail.component.html',
  styleUrls: ['./profile-license-detail.component.scss']
})
export class ProfileLicenseDetailComponent implements OnInit {
  activeTab: string;
  constructor() { }

  ngOnInit(): void {
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    // let url =this.router.url;
    //this.location.replaceState('statistic/create/' + this.active);
  }

}
