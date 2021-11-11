import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'status-document',
  templateUrl: './status-document.component.html',
  styleUrls: ['./status-document.component.scss']
})
export class StatusDocumentComponent implements OnInit {
  header:any;
  @Input()
  get dataHeader(): any { return this._dataHeader; }
  set dataHeader(dataHeader: any) {
    // debugger
    if (dataHeader != null) {
      this.header = dataHeader;
      this.selectStatus(this.header[0]);
    }
    if (dataHeader == null) {
    }
  }
  private _dataHeader = null;

  @Output() status = new EventEmitter<any>();

  constructor() { }

  ngOnInit() {

  }
  selectStatus(item){
    this.status.emit(item);
    // console.log(item)
  }
}
