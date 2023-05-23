import { TagModelClass } from 'ngx-chips/core/accessor';
import { MathFormulaType } from '../enums/math-formula-type';

export interface FormulaModel<T> extends TagModelClass {
  display: string,
  value: T,
  type: MathFormulaType,
  readonly: boolean,
}
