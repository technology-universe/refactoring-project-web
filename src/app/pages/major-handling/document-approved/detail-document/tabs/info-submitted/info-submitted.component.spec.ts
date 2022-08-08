import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoSubmittedComponent } from './info-submitted.component';

describe('InfoSubmittedComponent', () => {
  let component: InfoSubmittedComponent;
  let fixture: ComponentFixture<InfoSubmittedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InfoSubmittedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InfoSubmittedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
