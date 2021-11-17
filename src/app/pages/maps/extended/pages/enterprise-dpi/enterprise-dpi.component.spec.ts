import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnterpriseDpiComponent } from './enterprise-dpi.component';

describe('EnterpriseDpiComponent', () => {
  let component: EnterpriseDpiComponent;
  let fixture: ComponentFixture<EnterpriseDpiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EnterpriseDpiComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EnterpriseDpiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
