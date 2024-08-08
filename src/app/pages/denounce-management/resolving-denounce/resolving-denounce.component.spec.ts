import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResolvingDenounceComponent } from './resolving-denounce.component';

describe('ResolvingDenounceComponent', () => {
  let component: ResolvingDenounceComponent;
  let fixture: ComponentFixture<ResolvingDenounceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResolvingDenounceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResolvingDenounceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
