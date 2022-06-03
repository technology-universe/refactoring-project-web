import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxSingleChoiceComponent } from './selectbox-single-choice.component';

describe('SelectboxSingleChoiceComponent', () => {
  let component: SelectboxSingleChoiceComponent;
  let fixture: ComponentFixture<SelectboxSingleChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxSingleChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxSingleChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
