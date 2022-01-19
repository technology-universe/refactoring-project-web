import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { AutoFormRegex } from '@core/lib/auto-form-regex';

@Component({
  selector: 'auto-form',
  templateUrl: './auto-form.component.html',
  styleUrls: ['./auto-form.component.scss']
})
export class AutoFormComponent implements OnInit {
  @Input() data: object;
  @Input() isCreatePage: boolean;
  @Output() onFormChange = new EventEmitter<object>();

  constructor() {
  }

  ngOnInit(): void {
    if (!this.data) this.data = {};
    if (typeof this.isCreatePage != "boolean") this.isCreatePage = true;
  }

  orderBySeqNumber = (old, nw) => {
    if( old.value.seqNumber > nw.value.seqNumber){
      return 1
    } else {
      return -1
    }
  }

  checkFirstInputKey(key: string){
    return AutoFormProcess.checkFirstInputKey(key, this.data);
  }

  validate(type: string, value, maxSize: number, minSize: number, maxValue: string, minValue: string) {
    return AutoFormRegex.AutoValidate(type, value, maxSize, minSize, maxValue, minValue);
  }

  onChangeInput(){
    this.onFormChange.emit(this.data);
  }

}
