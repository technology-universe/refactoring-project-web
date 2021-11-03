import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MechMetalCreateComponent } from './mech-metal-create.component';

describe('MechMetalCreateComponent', () => {
  let component: MechMetalCreateComponent;
  let fixture: ComponentFixture<MechMetalCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MechMetalCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MechMetalCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
