import { Component, OnInit, ViewChild } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'tab-handle',
  templateUrl: './tab-handle.component.html',
  styleUrls: ['./tab-handle.component.scss']
})
export class TabHandleComponent implements OnInit {
  activeTab: string ;
  selectedDocumentId: string;
  @ViewChild('tabset') tabset;
  constructor(
    private location: Location,
    public activatedRoute: ActivatedRoute,
    private routerService: Router,

  ) {
    this.activatedRoute.params.subscribe(params => {
      this.selectedDocumentId = params.id;
      let url = this.routerService.url;
      let urlNew = url.replace(this.selectedDocumentId, "");
      this.location.replaceState(urlNew + 'document-handle/' + this.activeTab + `/${this.selectedDocumentId}`);
      // this.location.replaceState("major-handling/document-management/" + this.activeTab + `/${this.selectedDocumentId}`);

    })
  }

  ngOnInit(): void {
  }
  ngAfterViewInit(): void {
    if (!this.activeTab) this.activeTab = "document-file-appraisal";
    this.tabset.select(this.activeTab); 
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
    // this.location.replaceState("major-handling/document-management/document-handle" + this.activeTab + `/${this.selectedDocumentId}`);
    let url = this.routerService.url;
    let urlNew = url.replace(this.selectedDocumentId, "");
    this.location.replaceState(urlNew + 'document-handle/' + this.activeTab + `/${this.selectedDocumentId}`);
  }
}
