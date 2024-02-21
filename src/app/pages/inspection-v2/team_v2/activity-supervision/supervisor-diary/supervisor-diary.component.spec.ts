import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorDiaryComponent } from './supervisor-diary.component';

describe('SupervisorDiaryComponent', () => {
  let component: SupervisorDiaryComponent;
  let fixture: ComponentFixture<SupervisorDiaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupervisorDiaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupervisorDiaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
