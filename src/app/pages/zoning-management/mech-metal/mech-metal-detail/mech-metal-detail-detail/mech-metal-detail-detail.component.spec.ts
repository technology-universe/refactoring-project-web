import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MechMetalDetailDetailComponent } from './mech-metal-detail-detail.component';

describe('MechMetalDetailDetailComponent', () => {
  let component: MechMetalDetailDetailComponent;
  let fixture: ComponentFixture<MechMetalDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MechMetalDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MechMetalDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
