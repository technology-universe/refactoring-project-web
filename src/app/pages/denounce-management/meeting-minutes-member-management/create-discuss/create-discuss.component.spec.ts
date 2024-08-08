import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateDiscussComponent } from './create-discuss.component';

describe('CreateDiscussComponent', () => {
  let component: CreateDiscussComponent;
  let fixture: ComponentFixture<CreateDiscussComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateDiscussComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateDiscussComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
