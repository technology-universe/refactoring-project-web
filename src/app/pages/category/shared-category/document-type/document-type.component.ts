import { Component, OnInit, ViewChild, } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

import { LegalDocumentTypeComponent } from './legal-document-type/legal-document-type.component';

@Component({
  selector: 'app-document-type',
  templateUrl: './document-type.component.html',
  styleUrls: ['./document-type.component.scss']
})



export class DocumentTypeComponent implements OnInit {

  active: string;
  @ViewChild('tabset') tabset;

  constructor(private location: Location, public toast: ToastrService, public translate: TranslateService,
    private routerService: Router, public activatedRoute: ActivatedRoute) {
    this.activatedRoute.params.subscribe(params => {
        this.active = params.id;
    })
  }
  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
      if (!this.active) this.active = "province";
      this.tabset.select(this.active);
  }

  changeTab($event) {
      this.active = $event.nextId;
      this.location.replaceState("category/shared/1");
  }

}
