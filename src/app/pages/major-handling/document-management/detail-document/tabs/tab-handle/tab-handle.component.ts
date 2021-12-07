import { Component, OnInit, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ChangeURLModel } from '@app/shared/models/global.model';
import { BasicService } from '@app/core/services/basic/basic.service';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'tab-handle',
  templateUrl: './tab-handle.component.html',
  styleUrls: ['./tab-handle.component.scss']
})
export class TabHandleComponent implements OnInit {
  activeTab: string;
  selectedDocumentId: string;
  baseUrl: string;
  @ViewChild('tabset') tabset;
  constructor(
    private location: Location,
    public activatedRoute: ActivatedRoute,
    private routerService: Router,
    public basicService: BasicService,
  ) {
    this.activatedRoute.queryParams.subscribe(data => {
      this.activeTab = data.currentTab ? data.currentTab : "document-file-appraisal";
    })
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;

      console.log(params)
    });
  }

    // this.activatedRoute.queryParams.subscribe(params => {
    //   if (params.currentTab) {
    //     this.tabset = params.currentTab;
    //   }
    // }
    // );
  

  ngOnInit(): void {
    this.changeUrl();
    this.checkUrl();
  }
  // ngAfterViewInit(): void {
  //   if (!this.activeTab) this.activeTab = "document-file-appraisal";
  //   this.tabset.select(this.activeTab);

  // }
  changeTab($event) {
    this.activeTab = $event.nextId;
    this.changeUrl();

    // this.routerService.navigate([this.baseUrl], { queryParams: { 'currentTab': this.activeTab } });
  }
  checkUrl() {
    // debugger
    // let url = this.routerService.url;
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    this.baseUrl = arrData;
  }
  changeUrl() {
    // debugger

    let currentUrl = window.location.pathname;
    let data = [{
      key: "currentTab",
      value: this.activeTab
    }] as ChangeURLModel[];
    this.basicService.replaceUrlParams(currentUrl, data);
  }
}
