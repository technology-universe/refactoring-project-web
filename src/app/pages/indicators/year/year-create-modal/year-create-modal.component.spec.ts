import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YearCreateModalComponent } from './year-create-modal.component';

describe('YearCreateModalComponent', () => {
  let component: YearCreateModalComponent;
  let fixture: ComponentFixture<YearCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ YearCreateModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(YearCreateModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
