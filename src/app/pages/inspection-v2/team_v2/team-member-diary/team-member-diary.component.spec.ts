import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamMemberDiaryComponent } from './team-member-diary.component';

describe('TeamMemberDiaryComponent', () => {
  let component: TeamMemberDiaryComponent;
  let fixture: ComponentFixture<TeamMemberDiaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeamMemberDiaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TeamMemberDiaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
