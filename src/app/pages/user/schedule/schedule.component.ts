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

  active: string = "work";
  @ViewChild('tabset') tabset;

  constructor(private location: Location, public toast: ToastrService, public translate: TranslateService) {
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.tabset.select(this.active); 
  }

}
