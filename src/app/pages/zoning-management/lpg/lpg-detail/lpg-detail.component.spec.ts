import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpgDetailComponent } from './lpg-detail.component';

describe('LpgDetailComponent', () => {
  let component: LpgDetailComponent;
  let fixture: ComponentFixture<LpgDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpgDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LpgDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
