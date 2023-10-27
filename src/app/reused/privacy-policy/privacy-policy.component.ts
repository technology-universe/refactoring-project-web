import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss'],
})
export class PrivacyPolicyComponent implements OnInit {
  @ViewChild('contentContainer') set contentContainer(value: ElementRef) {
    if (!value) return;
    value.nativeElement.innerHTML = this.content;
  }
  
  @Input() content: string;

  constructor() {}

  ngOnInit(): void {}
}
