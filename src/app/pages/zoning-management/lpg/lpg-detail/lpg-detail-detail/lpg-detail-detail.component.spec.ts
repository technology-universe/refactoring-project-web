import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpgDetailDetailComponent } from './lpg-detail-detail.component';

describe('LpgDetailDetailComponent', () => {
  let component: LpgDetailDetailComponent;
  let fixture: ComponentFixture<LpgDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpgDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LpgDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
