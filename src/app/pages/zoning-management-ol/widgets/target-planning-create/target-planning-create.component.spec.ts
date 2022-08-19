import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TargetPlanningCreateComponent } from './target-planning-create.component';

describe('TargetPlanningCreateComponent', () => {
  let component: TargetPlanningCreateComponent;
  let fixture: ComponentFixture<TargetPlanningCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TargetPlanningCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TargetPlanningCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
