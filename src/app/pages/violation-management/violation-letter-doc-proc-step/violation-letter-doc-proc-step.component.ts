import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-violation-letter-doc-proc-step',
  templateUrl: './violation-letter-doc-proc-step.component.html',
  styleUrls: ['./violation-letter-doc-proc-step.component.scss']
})
export class ViolationLetterDocProcStepComponent implements OnInit {

    baseStepCode: string = '';
    baseStepCodeAgain: string = '';
    ShowPending: boolean;
    destroy$: Subject<void> = new Subject();
    showForwardButton: boolean;
    constructor(private route: ActivatedRoute) {
      this.route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
        this.baseStepCode = data.baseStepCode;
        this.showForwardButton = data.showForwardButton ?? true;
        this.ShowPending = data.ShowPending ?? false;
      });
    }

    ngOnInit(): void {}

    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();
    }

    handleChangeTab($event) {}
  }
