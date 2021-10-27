import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MechMetalDetailComponent } from './mech-metal-detail.component';

describe('MechMetalDetailComponent', () => {
  let component: MechMetalDetailComponent;
  let fixture: ComponentFixture<MechMetalDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MechMetalDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MechMetalDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
