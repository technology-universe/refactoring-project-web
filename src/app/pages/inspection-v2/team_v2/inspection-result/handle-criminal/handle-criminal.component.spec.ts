import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandleCriminalComponent } from './handle-criminal.component';

describe('HandleCriminalComponent', () => {
  let component: HandleCriminalComponent;
  let fixture: ComponentFixture<HandleCriminalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HandleCriminalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HandleCriminalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
