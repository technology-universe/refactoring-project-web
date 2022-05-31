import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoDesignFormComponent } from './auto-design-form.component';

describe('AutoDesignFormComponent', () => {
  let component: AutoDesignFormComponent;
  let fixture: ComponentFixture<AutoDesignFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoDesignFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoDesignFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
