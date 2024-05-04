import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-processing-specialist',
  templateUrl: './processing-specialist.component.html',
  styleUrls: ['./processing-specialist.component.scss'],
})
export class ProcessingSpecialistComponent implements OnInit {
  baseStepCode: string = 'COMPLAIN_LEADER_DEPARMENT_COORDINATE';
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
