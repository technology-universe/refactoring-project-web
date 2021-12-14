import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateForDocComponent } from './create.component';

describe('CreateComponent', () => {
  let component: CreateForDocComponent;
  let fixture: ComponentFixture<CreateForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
