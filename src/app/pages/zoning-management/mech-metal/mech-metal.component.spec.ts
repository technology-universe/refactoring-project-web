import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MechMetalComponent } from './mech-metal.component';

describe('MechMetalComponent', () => {
  let component: MechMetalComponent;
  let fixture: ComponentFixture<MechMetalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MechMetalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MechMetalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
