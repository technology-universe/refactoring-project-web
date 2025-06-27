import { HttpClient } from '@angular/common/http';
import { Directive, ElementRef, Input } from '@angular/core';
import { environment } from '@env/environment';

@Directive({
  selector: 'img[src]',
})
export class ImageTokenDirective {
  private readonly _listHostname = [
    environment.SYSTEM_API_URL,
    environment.MAIN_API_URL,
    environment.CAT_API_URL,
    environment.ITD_API_URL,
    environment.ITP_API_URL,
    environment.PB_API_URL,
    environment.RPA_API_URL,
    environment.DYNAMIC_API_URL,
    environment.SURVEY_API_URL,
    environment.NOTIFICATION_API_URL,
    environment.DRT_API_URL,
  ];

  @Input('src') set src(value: string) {
    this.convertImageToBase64String(value);
  }

  constructor(private elementRef: ElementRef, private http: HttpClient) {}

  convertImageToBase64String(url: string) {
    if (!url) return;

    const imageTag = this.elementRef.nativeElement as HTMLImageElement;
    if (!this._listHostname.some((hostname) => url.includes(hostname))) {
      imageTag.src = url;
      return;
    }

    try {
      const validUrl = new URL(url);
      if (!validUrl?.host || !validUrl.href) {
        imageTag.src = validUrl.href;
        return;
      }

      this.http
        .get(validUrl.href, { responseType: 'blob' })
        .subscribe((blob) => {
          const url = window.URL.createObjectURL(blob);
          imageTag.src = url;
        });
    } catch {}
  }
}
