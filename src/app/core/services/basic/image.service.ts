import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ImageService {
  images: { url: string; base64: string }[] = [];

  upsert(url: string, base64: string) {
    const image = this.get(url);
    if (image) {
      image.base64 = base64;
    } else {
      this.images.push({ url, base64 });
    }
  }

  get(url: string) {
    return this.images.find((image) => image.url === url);
  }
}
