import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlanningSelectModalComponent } from './planning-select-modal.component';

describe('PlanningSelectModalComponent', () => {
  let component: PlanningSelectModalComponent;
  let fixture: ComponentFixture<PlanningSelectModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PlanningSelectModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanningSelectModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
