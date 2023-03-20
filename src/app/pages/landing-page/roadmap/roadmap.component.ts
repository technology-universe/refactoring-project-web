import { Component, OnInit } from '@angular/core';
import AOS from 'aos';

@Component({
  selector: 'app-roadmap',
  templateUrl: './roadmap.component.html',
  styleUrls: ['./roadmap.component.scss'],
})
export class RoadmapComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
    AOS.init();
  }
}
