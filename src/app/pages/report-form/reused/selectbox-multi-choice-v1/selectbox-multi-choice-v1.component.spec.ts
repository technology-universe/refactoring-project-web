import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxMultiChoiceV1Component } from './selectbox-multi-choice-v1.component';

describe('SelectboxMultiChoiceV1Component', () => {
  let component: SelectboxMultiChoiceV1Component;
  let fixture: ComponentFixture<SelectboxMultiChoiceV1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxMultiChoiceV1Component ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxMultiChoiceV1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
