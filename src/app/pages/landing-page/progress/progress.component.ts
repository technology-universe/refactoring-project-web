import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-progress',
  templateUrl: './progress.component.html',
  styleUrls: ['./progress.component.scss'],
})
export class ProgressComponent implements OnInit {
  @Input() isDarkMode: boolean;
  @ViewChild('steps') _stepsElement: ElementRef;
  @ViewChild('progress') _progressElement: ElementRef;
  steps = [];

  constructor() {}

  ngOnInit(): void {}

  ngAfterViewInit() {
    const stepsElement = this._stepsElement.nativeElement as HTMLElement;
    const steps = stepsElement.getElementsByClassName('step');

    for (let index = 0; index < steps.length; index++) {
      const element = steps[index] as HTMLElement;
      const id = element.id;

      setTimeout(() => {
        this.progress(id);
      }, 2000 * (index + 1));
    }

    Array.prototype.forEach.call(steps, (e) => {
      this.steps.push(e);
      e.addEventListener('click', (x) => {
        this.progress(x.target.id);
      });
    });
  }

  progress(stepNum) {
    const progressElement = this._progressElement.nativeElement as HTMLElement;
    const stepsElement = this._stepsElement.nativeElement as HTMLElement;

    const components = progressElement.getElementsByClassName('percent');
    const steps = stepsElement.getElementsByClassName('step');

    const p = stepNum * (100 / (steps.length - 1));
    (components.item(0) as HTMLElement).style.width = `${p}%`;
    this.steps.forEach((e) => {
      if (e.id === stepNum) {
        e.classList.add('selected');
        e.classList.remove('completed');
      }
      if (e.id < stepNum) {
        e.classList.add('completed');
      }
      if (e.id > stepNum) {
        e.classList.remove('selected', 'completed');
      }
    });
  }
}
