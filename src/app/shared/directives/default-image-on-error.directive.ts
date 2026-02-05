import { Directive, HostListener, Input } from '@angular/core';

@Directive({
  selector: 'img[alt]',
})
export class DefaultImageOnErrorDirective {
  @Input() noDefault: boolean = false;
  @Input() defaultImageOnError: string =
    'assets/images/icons/unknown-photo.png';

  @HostListener('error', ['$event'])
  handleError(event: ErrorEvent): void {
    if (this.noDefault) {
      (event.target as HTMLImageElement).remove();
      return;
    }
    (event.target as HTMLImageElement).src = this.defaultImageOnError;
  }
}
