import { Pipe, PipeTransform } from '@angular/core';
import { ObjectFieldModel } from '../models/main.model';

@Pipe({
  name: 'removeGuidField',
  pure: false,
})
export class RemoveGuidFieldPipe implements PipeTransform {
  transform(fields: ObjectFieldModel[]): any {
    if (!fields?.length) return fields;
    return fields.filter(
      (field) => !['guid'].includes(field?.dataType?.toLowerCase())
    );
  }
}
