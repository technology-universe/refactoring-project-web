import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupportedForeignComponent } from './supported-foreign.component';

describe('SupportedForeignComponent', () => {
  let component: SupportedForeignComponent;
  let fixture: ComponentFixture<SupportedForeignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SupportedForeignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SupportedForeignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
