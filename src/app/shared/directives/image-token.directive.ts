import { Directive, ElementRef, Input } from '@angular/core';
import { CacheConst } from '@app/core/constant/AnyConstant';
import { CacheAll } from '@app/core/lib/cache';

@Directive({
  selector: 'img[src]',
})
export class ImageTokenDirective {
  @Input('src') set src(value: string) {
    this.convertImageToBase64String(value);
  }

  constructor(private elementRef: ElementRef) {}

  convertImageToBase64String(url: string) {
    if (!url) return;

    const token = CacheAll.getCookie(CacheConst.USER_TOKEN);
    const imageTag = this.elementRef.nativeElement as HTMLImageElement;
    imageTag.src = url + (url.includes('?') ? '&' : '?') + 'token=' + token;
  }
}
