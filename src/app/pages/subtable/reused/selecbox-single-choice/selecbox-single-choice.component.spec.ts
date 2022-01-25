import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxSingleChoiceComponentSubTable } from './selecbox-single-choice.component';

describe('SelecboxSingleChoiceComponent', () => {
  let component: SelecboxSingleChoiceComponentSubTable;
  let fixture: ComponentFixture<SelecboxSingleChoiceComponentSubTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxSingleChoiceComponentSubTable ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxSingleChoiceComponentSubTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
