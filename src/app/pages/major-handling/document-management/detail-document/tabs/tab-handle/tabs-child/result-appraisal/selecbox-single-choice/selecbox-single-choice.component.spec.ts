import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxSingleChoiceDocComponent } from './selecbox-single-choice.component';

describe('SelecboxSingleChoiceComponent', () => {
  let component: SelecboxSingleChoiceDocComponent;
  let fixture: ComponentFixture<SelecboxSingleChoiceDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxSingleChoiceDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxSingleChoiceDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
