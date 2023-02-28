import { Component, OnInit } from '@angular/core';
import AOS from 'aos';

@Component({
  selector: 'app-sharing',
  templateUrl: './sharing.component.html',
  styleUrls: ['./sharing.component.scss'],
})
export class SharingComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {
    AOS.init();
  }
}
