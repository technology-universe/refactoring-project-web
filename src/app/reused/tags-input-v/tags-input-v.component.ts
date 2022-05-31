import { Component, forwardRef, Input, Output, EventEmitter } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead/public_api';

const noop = () => {};

const CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => TagsInputVComponent),
  multi: true
};

export interface TagsChangedEvent {
  change: string,
  tag: any
}

@Component({
  selector: 'tags-input-v',
  templateUrl: './tags-input-v.component.html',
  styleUrls: ['./tags-input-v.component.scss'],
  providers: [CUSTOM_INPUT_CONTROL_VALUE_ACCESSOR]
})
export class TagsInputVComponent implements ControlValueAccessor {
  selected:string = '';
  public tags: Array<any> = [];
  private onTouchedCallback: () => void = noop;
  private onChangeCallback: (_: any) => void = noop;

  @Input() maxTags: number;
  @Input() removeLastOnBackspace: boolean = false;
  @Input() canDeleteTags: boolean = true;
  @Input() canAddTags: boolean = true;
  @Input() placeholder: string = '';
  @Input() options: any = null;
  @Input() displayField: string = 'displayValue';
  @Input() minLengthBeforeOptions: number = 1;
  @Input() scrollableOptions: boolean = false;
  @Input() scrollableOptionsInView: number = 5;
  @Output() onTagsChanged: EventEmitter<TagsChangedEvent> = new EventEmitter();
  @Output() onMaxTagsReached: EventEmitter<void> = new EventEmitter();
  @Output() onNoOptionsMatch: EventEmitter<boolean> = new EventEmitter();

  getPlaceholder(): string {
    if(this.tags && this.tags.length > 0){
        return '';
    }
    return this.placeholder;
  }

  private tagsChanged(type: string, tag: any): void {
      this.onChangeCallback(this.tags);
      this.onTagsChanged.emit({
          change: type,
          tag: tag
      });
      if(this.maximumOfTagsReached()){
          this.onMaxTagsReached.emit();
      }
  }

  removeLastTag(tagInput: HTMLInputElement): void {
      if(!this.removeLastOnBackspace || !this.tags.length) {
          return;
      }

      if (tagInput.value === ''){
          this.removeTag(this.tags[this.tags.length-1]);
      }
  }

  addTag(tagInput: HTMLInputElement): void {
      if (tagInput.value.trim() !== ''){
          let tag = {
              [this.displayField]: tagInput.value
          };
          this.addPredefinedTag(tag);
      }
      tagInput.value = '';
  }

  private addPredefinedTag(tag: Object): void {
      if (!this.maximumOfTagsReached()){
          this.tags.push(tag);
          this.tagsChanged('add', tag);
      }
  }

  removeTag(tagToRemove: any): void {
      if(!this.isDeleteable(tagToRemove)){
          return;
      }
      this.tags = this.tags.filter(tag => tagToRemove !== tag);
      this.tagsChanged('remove', tagToRemove);
  }

  maximumOfTagsReached(): boolean {
      return typeof this.maxTags !== 'undefined' && this.tags && this.tags.length>=this.maxTags;
  }

  isDeleteable(tag: any) {
      if(typeof tag.deleteable !== "undefined" && !tag.deleteable){
          return false;
      }
      return this.canDeleteTags;
  }

  typeaheadOnSelect(e:TypeaheadMatch):void {
      if(typeof e.item === 'string'){
          this.addPredefinedTag({
              [this.displayField]: e.value
          });
      }else {
          this.addPredefinedTag(e.item);
      }
      this.selected = '';
  }

  typeaheadOnNoMatch(e:any):void {
      if(typeof this.onNoOptionsMatch !== 'undefined'){
          this.onNoOptionsMatch.emit(e)
      }
  }

  writeValue(value: any) {
      if (value !== this.tags) {
          this.tags = value;
      }
  }

  registerOnChange(fn: any) {
      this.onChangeCallback = fn;
  }

  registerOnTouched(fn: any) {
      this.onTouchedCallback = fn;
  }
}
