import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainCriteriaSelectionComponent } from './main-criteria-selection.component';

describe('MainCriteriaSelectionComponent', () => {
  let component: MainCriteriaSelectionComponent;
  let fixture: ComponentFixture<MainCriteriaSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MainCriteriaSelectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MainCriteriaSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
