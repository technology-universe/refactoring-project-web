import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'tab-handle',
  templateUrl: './tab-handle.component.html',
  styleUrls: ['./tab-handle.component.scss']
})
export class TabHandleComponent implements OnInit {
  activeTab: string;

  constructor() { }

  ngOnInit(): void {
  }
  changeTab($event) {
    this.activeTab = $event.nextId;
  }
}
