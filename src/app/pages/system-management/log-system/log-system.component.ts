import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-log-system',
  templateUrl: './log-system.component.html',
  styleUrls: ['./log-system.component.scss'],
})
export class LogSystemComponent implements OnInit {
  activeTabId: string;

  constructor(private _activatedRoute: ActivatedRoute) {
    this._activatedRoute.queryParams.subscribe((params) => {
      this.activeTabId = params.tab;
    });
  }

  ngOnInit(): void {}
}
