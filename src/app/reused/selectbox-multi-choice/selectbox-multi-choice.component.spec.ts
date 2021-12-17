import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxMultiChoiceComponent } from './selectbox-multi-choice.component';

describe('SelectboxMultiChoiceComponent', () => {
  let component: SelectboxMultiChoiceComponent;
  let fixture: ComponentFixture<SelectboxMultiChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxMultiChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxMultiChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
