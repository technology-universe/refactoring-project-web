import { Directive, HostListener, Input, NgModule } from '@angular/core';

@Directive({
  selector: 'img[alt]',
})
export class DefaultImageOnErrorDirective {
  @Input() defaultImageOnError: string =
    'assets/images/icons/unknown-photo.png';

  @HostListener('error', ['$event'])
  handleError(event: ErrorEvent): void {
    (event.target as HTMLImageElement).src = this.defaultImageOnError;
  }
}
