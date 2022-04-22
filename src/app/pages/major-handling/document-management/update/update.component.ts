import { Component, OnInit, Output,EventEmitter } from '@angular/core';

@Component({
  selector: 'update-doc-model',
  templateUrl: './update.component.html',
  styleUrls: ['./update.component.scss']
})
export class UpdateComponent implements OnInit {
  @Output() onSubmitDoc = new EventEmitter<object>();

  constructor() { }

  ngOnInit(): void {
  }

}
