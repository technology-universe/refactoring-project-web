import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicSelectboxMultiChoiceComponent } from './selectbox-multi-choice.component';

describe('SelectboxMultiChoiceComponent', () => {
  let component: DynamicSelectboxMultiChoiceComponent;
  let fixture: ComponentFixture<DynamicSelectboxMultiChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicSelectboxMultiChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicSelectboxMultiChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
