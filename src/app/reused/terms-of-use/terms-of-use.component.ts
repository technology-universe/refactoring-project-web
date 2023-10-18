import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-terms-of-use',
  templateUrl: './terms-of-use.component.html',
  styleUrls: ['./terms-of-use.component.scss'],
})
export class TermsOfUseComponent implements OnInit {
  @ViewChild('contentContainer') set contentContainer(value: ElementRef) {
    if (!value) return;
    value.nativeElement.innerHTML = this.content;
  }

  @Input() content: string;

  constructor() {}

  ngOnInit(): void {}
}
