import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-letter-doc-proc-step',
  templateUrl: './letter-doc-proc-step.component.html',
  styleUrls: ['./letter-doc-proc-step.component.scss']
})
export class LetterDocProcStepComponent implements OnInit {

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
