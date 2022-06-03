import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoControlComponent } from './auto-control.component';

describe('AutoControlComponent', () => {
  let component: AutoControlComponent;
  let fixture: ComponentFixture<AutoControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoControlComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
