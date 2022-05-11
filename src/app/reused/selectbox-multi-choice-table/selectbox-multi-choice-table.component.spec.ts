import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectboxMultiChoiceTableComponent } from './selectbox-multi-choice-table.component';

describe('SelectboxMultiChoiceTableComponent', () => {
  let component: SelectboxMultiChoiceTableComponent;
  let fixture: ComponentFixture<SelectboxMultiChoiceTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectboxMultiChoiceTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelectboxMultiChoiceTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
