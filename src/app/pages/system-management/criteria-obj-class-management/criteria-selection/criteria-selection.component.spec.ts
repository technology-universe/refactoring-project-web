import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CriteriaSelectionComponent } from './criteria-selection.component';

describe('CriteriaSelectionComponent', () => {
  let component: CriteriaSelectionComponent;
  let fixture: ComponentFixture<CriteriaSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CriteriaSelectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CriteriaSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
