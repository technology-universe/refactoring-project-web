import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelecboxMultiChoiceComponent } from './selecbox-multi-choice.component';

describe('SelecboxMultiChoiceComponent', () => {
  let component: SelecboxMultiChoiceComponent;
  let fixture: ComponentFixture<SelecboxMultiChoiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelecboxMultiChoiceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SelecboxMultiChoiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
