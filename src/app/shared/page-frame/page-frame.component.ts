import { Component, Input, OnInit } from '@angular/core';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Subject, asyncScheduler } from 'rxjs';
import { distinct, filter, observeOn, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-page-frame',
  templateUrl: './page-frame.component.html',
  styleUrls: ['./page-frame.component.scss'],
})
export class PageFrameComponent implements OnInit {
  //#region Input, Output

  @Input() title: string;
  @Input() icon: string;
  @Input() breadcrumb: string;
  @Input() subBreadcrumb: string;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  destroy$: Subject<void> = new Subject();

  //#endregion

  //#region Constructor

  constructor(private _pubSubService: PubSubService) {
    this._pubSubService.onSidebarClickSubjectEvent
      .pipe(
        filter((data) => data),
        // distinct(({ name }) => name),
        observeOn(asyncScheduler),
        takeUntil(this.destroy$)
      )
      .subscribe((data) => {
        this.icon = data?.icon ?? 'mdi-format-list-bulleted';
        this.title = data?.name;
        this.breadcrumb = data?.isExpand ? data?.name : this.breadcrumb;
        this.subBreadcrumb = !data?.isExpand ? data?.name : this.subBreadcrumb;
      });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  //#endregion

  //#region Event

  //#endregion

  //#region Data

  //#endregion

  //#region Method

  //#endregion
}
