import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxMultiChoiceComponentSubTable } from './selecbox-multi-choice.component';

describe('SelecboxMultiChoiceComponent', () => {
  let component: SelecboxMultiChoiceComponentSubTable;
  let fixture: ComponentFixture<SelecboxMultiChoiceComponentSubTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxMultiChoiceComponentSubTable ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxMultiChoiceComponentSubTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
