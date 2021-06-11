import { Component, OnInit, Input, Output, EventEmitter, AfterContentInit, AfterViewInit, OnChanges } from '@angular/core';
import { FormControl, Validators } from '@angular/forms'
import { SelectList } from '../../shared/models/menu'
@Component({
  selector: 'map-selectbox',
  templateUrl: './selectbox.component.html',
  styleUrls: ['./selectbox.component.scss']
})
export class SelectboxComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() nameSelector: string = "";
  @Input() listData: SelectList[] = []
  @Input() defaultValue: string = "";
  @Output() selectedItem = new EventEmitter<{name: string, value: string}>()
  public selectItem: any;

  constructor() {
  }

  ngOnInit(): void {
    this.selectItem = new FormControl(this.defaultValue, [Validators.required]);
    this.selectItem.valueChanges.subscribe(value => {
      this.selectedItem.emit({ 
        name: this.nameSelector,
        value: value
      })
    })
  }
  ngOnChanges(): void {
    // if(this.selectItem){
    //   this.selectItem.setValue(this.defaultValue);
    // }
  }
  ngAfterViewInit(): void {

  }
}
