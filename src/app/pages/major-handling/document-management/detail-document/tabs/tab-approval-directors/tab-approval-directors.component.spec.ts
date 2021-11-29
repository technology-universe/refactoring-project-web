import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabApprovalDirectorsComponent } from './tab-approval-directors.component';

describe('TabApprovalDirectorsComponent', () => {
  let component: TabApprovalDirectorsComponent;
  let fixture: ComponentFixture<TabApprovalDirectorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabApprovalDirectorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabApprovalDirectorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
