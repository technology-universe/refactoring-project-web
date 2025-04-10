import { Directive, ElementRef } from '@angular/core';
import { environment } from '@env/environment';

@Directive({
  selector: '[devMode]',
})
export class IsDevDirective {
  constructor(private elementRef: ElementRef) {}

  ngOnInit(): void {
    if (environment.production) {
      this.elementRef?.nativeElement?.remove();
    }
  }
}
