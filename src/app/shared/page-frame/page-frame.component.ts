import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PubSubService } from '@app/core/services/pub-sub/pub-sub.service';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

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

  constructor(
    private _route: ActivatedRoute,
    private _pubSubService: PubSubService
  ) {
    this._route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.title = data?.title;
      this.icon = data?.icon ?? 'mdi mdi-format-list-bulleted';
      this.breadcrumb = data?.breadcrumb;
      this.subBreadcrumb = data?.subBreadcrumb;
    });

    this._pubSubService.onSidebarClickSubjectEvent
      .pipe(
        filter((data) => data),
        takeUntil(this.destroy$)
      )
      .subscribe((data) => {
        this.title = data.name;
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
