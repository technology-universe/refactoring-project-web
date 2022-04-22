import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxMultiChoiceDocComponent } from './selecbox-multi-choice.component';

describe('SelecboxMultiChoiceComponent', () => {
  let component: SelecboxMultiChoiceDocComponent;
  let fixture: ComponentFixture<SelecboxMultiChoiceDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxMultiChoiceDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxMultiChoiceDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
