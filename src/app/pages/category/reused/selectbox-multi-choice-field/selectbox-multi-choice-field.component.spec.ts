import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxMultiChoiceFieldComponent } from './selectbox-multi-choice-field.component';

describe('SelectboxMultiChoiceFieldComponent', () => {
  let component: SelectboxMultiChoiceFieldComponent;
  let fixture: ComponentFixture<SelectboxMultiChoiceFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxMultiChoiceFieldComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxMultiChoiceFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
