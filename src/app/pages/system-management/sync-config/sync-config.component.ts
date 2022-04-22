import { Component, OnInit, ViewChild } from '@angular/core';
import {Location} from '@angular/common'; 
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { Basic } from '@core/lib/basic';

@Component({
  selector: 'app-sync-config',
  templateUrl: './sync-config.component.html',
  styleUrls: ['./sync-config.component.scss']
})
export class SyncConfigComponent implements OnInit {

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
    if (!this.active) this.active = "task";
    this.tabset.select(this.active); 
  }

  changeTab($event){
    this.active = $event.nextId;
    this.location.replaceState("system-management/sync-config/" + this.active);
  }
}
