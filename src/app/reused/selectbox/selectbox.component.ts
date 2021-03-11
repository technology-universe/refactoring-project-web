import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';

@Component({
  selector: 'selectbox',
  templateUrl: './selectbox.component.html',
  styleUrls: ['./selectbox.component.scss']
})
export class SelectboxComponent implements OnInit {
  @Input() data: any;
  @Output() onSelect = new EventEmitter<any>();

  constructor() { }

  ngOnInit(): void {
  }

  onChange($event){
    let selectedIndex:number = $event.target["selectedIndex"];
    let id = $event.target.options[selectedIndex].getAttribute("ser_id");
    let name = $event.target.value;
    this.onSelect.emit({
      ser_id: id,
      ser_name: name
    })
  }

}
