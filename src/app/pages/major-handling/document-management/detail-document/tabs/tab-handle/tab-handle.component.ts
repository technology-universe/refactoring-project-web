import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BasicService } from '@app/core/services/basic/basic.service';

@Component({
  selector: 'tab-handle',
  templateUrl: './tab-handle.component.html',
  styleUrls: ['./tab-handle.component.scss']
})
export class TabHandleComponent implements OnInit {
  activeTab: string;
  selectedDocumentId: string;
  id2: string;
  baseUrl: string;
  @ViewChild('tabset') tabset;
  constructor(
    public activatedRoute: ActivatedRoute,
    private routerService: Router,
    public basicService: BasicService,
    private cd: ChangeDetectorRef
  ) {

    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
      this.id2 = params.id2;
    });
    this.activatedRoute.queryParams.subscribe(data => {
      this.activeTab = data.currentTab;
    });
  }



  ngOnInit(): void {
    // this.changeUrl();
    this.checkUrl();
  }
  ngAfterViewInit(): void {
    // setTimeout(() => {
    if (!this.activeTab) this.activeTab = "document-file-appraisal";
    this.tabset.select(this.activeTab);
    this.cd.detectChanges();
    // }, 200)

  }

  changeTab($event) {
    this.activeTab = $event.nextId;
    this.routerService.navigate([this.baseUrl], { queryParams: { 'currentTab': this.activeTab } });
  }
  checkUrl() {
    // let url = this.routerService.url;
    let url = this.routerService.parseUrl(this.routerService.url);
    url.queryParams = {};
    let arrData = url.toString();
    let arr = arrData.split('/');
    this.baseUrl = arrData;
  }

}
