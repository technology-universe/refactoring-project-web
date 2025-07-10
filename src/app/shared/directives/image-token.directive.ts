import { HttpClient } from '@angular/common/http';
import { Directive, ElementRef, Input } from '@angular/core';
import { ImageService } from '@app/core/services/basic/image.service';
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

  constructor(
    private elementRef: ElementRef,
    private http: HttpClient,
    private imageService: ImageService
  ) {}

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

      const image = this.imageService.get(url);
      if (image?.base64) {
        imageTag.src = image.base64;
        return;
      }

      this.http
        .get(validUrl.href, { responseType: 'blob' })
        .subscribe((blob) => {
          const base64 = window.URL.createObjectURL(blob);
          imageTag.src = base64;
          this.imageService.upsert(url, base64);
        });
    } catch {}
  }
}
