import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateLinkDataComponent } from './create-link-data.component';

describe('CreateLinkDataComponent', () => {
  let component: CreateLinkDataComponent;
  let fixture: ComponentFixture<CreateLinkDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateLinkDataComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateLinkDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
