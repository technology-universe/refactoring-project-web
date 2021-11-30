import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabApprovalDepartmentLeaderComponent } from './tab-approval-department-leader.component';

describe('TabApprovalDepartmentLeaderComponent', () => {
  let component: TabApprovalDepartmentLeaderComponent;
  let fixture: ComponentFixture<TabApprovalDepartmentLeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabApprovalDepartmentLeaderComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabApprovalDepartmentLeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
