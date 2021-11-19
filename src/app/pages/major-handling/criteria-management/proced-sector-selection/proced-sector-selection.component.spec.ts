import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcedSectorSelectionComponent } from './proced-sector-selection.component';

describe('ProcedSectorSelectionComponent', () => {
  let component: ProcedSectorSelectionComponent;
  let fixture: ComponentFixture<ProcedSectorSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcedSectorSelectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcedSectorSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
