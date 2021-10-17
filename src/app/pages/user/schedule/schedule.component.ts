import { Component, OnInit, ViewChild } from '@angular/core';
import {Location} from '@angular/common'; 
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-schedule',
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.scss']
})
export class ScheduleComponent implements OnInit {

  active: string;
  @ViewChild('tabset') tabset;

  constructor(private location: Location, public toast: ToastrService, public translate: TranslateService, public activatedRoute: ActivatedRoute) { 
      this.activatedRoute.params.subscribe(params => {
        this.active = params.id;
      })
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    if (!this.active) this.active = "work";
    this.tabset.select(this.active); 
  }

  changeTab($event){
    this.active = $event.nextId;
    this.location.replaceState("user/schedule/" + this.active);
  }

}
