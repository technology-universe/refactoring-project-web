import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MechMetalDetailCreateComponent } from './mech-metal-detail-create.component';

describe('MechMetalDetailCreateComponent', () => {
  let component: MechMetalDetailCreateComponent;
  let fixture: ComponentFixture<MechMetalDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MechMetalDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MechMetalDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
