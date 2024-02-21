import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandleDisciplineComponent } from './handle-discipline.component';

describe('HandleDisciplineComponent', () => {
  let component: HandleDisciplineComponent;
  let fixture: ComponentFixture<HandleDisciplineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HandleDisciplineComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HandleDisciplineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
