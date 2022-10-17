import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicSelectboxSingleChoiceComponent } from './selectbox-single-choice.component';

describe('DynamicSelectboxSingleChoiceComponent', () => {
  let component: DynamicSelectboxSingleChoiceComponent;
  let fixture: ComponentFixture<DynamicSelectboxSingleChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicSelectboxSingleChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicSelectboxSingleChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
