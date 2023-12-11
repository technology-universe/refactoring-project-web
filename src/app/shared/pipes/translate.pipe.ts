import { ChangeDetectorRef, Pipe, PipeTransform } from '@angular/core';
import { BasicService } from '@app/core/services/basic/basic.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Pipe({
  name: 'translate',
  pure: false,
})
export class CustomTranslatePipe
  extends TranslatePipe
  implements PipeTransform
{
  private readonly TRANSLATE_VALUE = this._basicService.TRANSLATE_VALUE;

  constructor(
    translate: TranslateService,
    _ref: ChangeDetectorRef,
    private _basicService: BasicService
  ) {
    super(translate, _ref);
  }

  transform(value: string, ...args) {
    const result =
      this.TRANSLATE_VALUE?.[value] ?? super.transform(value, ...args);
    return result;
  }
}
