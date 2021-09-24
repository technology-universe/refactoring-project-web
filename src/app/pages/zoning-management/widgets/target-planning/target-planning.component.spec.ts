import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetPlanningComponent } from './target-planning.component';

describe('TargetPlanningComponent', () => {
  let component: TargetPlanningComponent;
  let fixture: ComponentFixture<TargetPlanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetPlanningComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TargetPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
