import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxSingleChoiceComponent } from './selecbox-single-choice.component';

describe('SelecboxSingleChoiceComponent', () => {
  let component: SelecboxSingleChoiceComponent;
  let fixture: ComponentFixture<SelecboxSingleChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxSingleChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxSingleChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
