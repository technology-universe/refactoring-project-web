import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-denounce-doc-proc-step',
  templateUrl: './denounce-doc-proc-step.component.html',
  styleUrls: ['./denounce-doc-proc-step.component.scss']
})
export class DenounceDocProcStepComponent implements OnInit {
  baseStepCode: string = '';
  destroy$: Subject<void> = new Subject();

  constructor(private route: ActivatedRoute) {
    this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.baseStepCode = data.baseStepCode;
    });
  }

  ngOnInit(): void {}

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  handleChangeTab($event) {}
}


