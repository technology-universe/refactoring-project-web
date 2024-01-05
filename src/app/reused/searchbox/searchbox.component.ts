import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'searchbox',
  templateUrl: './searchbox.component.html',
  styleUrls: ['./searchbox.component.scss']
})
export class SearchboxComponent implements OnInit {
  @Input() id: string;
  @Input() timer: number;
  @Input() value: string;
  @Output() onSearch = new EventEmitter<any>();

  private modelChanged: Subject<string> = new Subject<string>();
  private subscription: Subscription;
  private debounceTime = 300;

  constructor() { }

  ngOnInit(): void {
    this.value = this.value ? decodeURIComponent(this.value) : "";
    // if (!this.timer) this.timer = 300;
    this.subscription = this.modelChanged
      .pipe(
        debounceTime(this.debounceTime),
      )
      .subscribe((textSearch) => {
        this.functionToBeCalled(textSearch);
      });
  }

  ngAfterViewInit() {
    // this.initSearch(this.id);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  functionToBeCalled(textSearch: string) {
    const validTextSearch = textSearch?.trim();
    this.onSearch.emit({
      search_string: validTextSearch?.length > 0 ? encodeURIComponent(validTextSearch) : "",
    })
  }

  inputChanged($event) {
    const textSearch = $event.target.value;
    this.modelChanged.next(textSearch);
  }

  // initSearch(divId){
  //   let searchDom = document.getElementById(divId) as HTMLInputElement;
  //   searchDom.addEventListener("keydown", this.delay(function (e) {
  //     if (searchDom.value){
  //       this.onSearch.emit({
  //         search_string: encodeURIComponent(searchDom.value) 
  //       })
  //     } else {
  //       this.onSearch.emit({
  //         search_string: ""
  //       })
  //     }
  //   }, this.timer).bind(this));
  // }

  // delay(callback, ms) {
  //   var timer;
  //   return function() {
  //       var context = this, args = arguments;
  //       clearTimeout(timer);
  //       timer = setTimeout(function () {
  //         callback.apply(context, args);
  //       }, ms || 0);
  //   };
  // }

  refresh() {
    this.value = "";
    let searchDom = document.getElementById(this.id) as HTMLInputElement;
    searchDom.value = this.value;
  }
}
